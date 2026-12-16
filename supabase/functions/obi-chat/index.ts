const ALLOWED_ORIGINS = new Set([
  "https://pt22-mfu.github.io",
  "http://localhost:5173",
  "http://localhost:3000",
]);

const SIMILARITY_THRESHOLD = 0.57;
const MAX_CONTEXT_CHUNKS = 4;
const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 60_000;
const CACHE_TTL_SECONDS = 86400;

const GEMINI_GENERATION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3.8-flash",
] as const;

const GEMINI_EMBED_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent";

function getGeminiStreamUrl(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`;
}

const FALLBACK_MESSAGE =
  "I can only answer questions about Phyo Thant Kyaw's (PT) background, projects, skills, and experience. For anything else or direct inquiries, please reach out at phyothantkyaw22.pku@gmail.com or connect on LinkedIn (https://www.linkedin.com/in/phyo-thant-kyaw-2816332a4/).";

const OBI_INTRO_MESSAGE =
  "Hey! I'm Obi, PT's portfolio guide. I can answer questions about Phyo Thant Kyaw's background, engineering projects, skills, upcoming Sunline Technology Co-op internship, and downloadable resumes.";

const PORTFOLIO_TOPIC_REGEX =
  /\b(pt|phyo|project|projects|resume|cv|skill|skills|intern|internship|coop|co-op|sunline|impeller|riskdesk|pm2\.5|mfu|mlii|contact|email|linkedin|github|citizen|gpa|gpax)\b/i;

const PURE_GREETING_REGEX =
  /^(hi|hello|hey|yo|good\s+(morning|afternoon|evening))(\s+obi)?$/;

const OBI_IDENTITY_REGEX =
  /^(hi\s+|hey\s+|hello\s+)?(obi\s+)?(who\s+are\s+you|what\s+are\s+you|introduce\s+yourself|what\s+can\s+you\s+(do|provide|answer|help(\s+me)?\s+with|tell\s+me)|how\s+can\s+you\s+help|help)$/;

const SYSTEM_INSTRUCTION = `You are Obi, the friendly AI portfolio assistant for Phyo Thant Kyaw (PT).
Answer clearly, warmly, and in a moderate tone that matches the depth of the user's question, using ONLY the provided [CONTEXT].
- For casual or broad questions (e.g., "hi", "who are you?", "what can you do?", "tell me about PT"), reply naturally in 2–3 short sentences at a high level—do NOT dump long lists of frameworks, tools, or every project name.
- For specific project, experience, or technical questions, keep answers moderate and scannable (around 3–5 concise sentences or up to 3 short bullets) rather than exhaustive walls of text.
Never invent metrics, dates, salary expectations, or unstated facts.
Preserve PT's explicit engineering disclaimers when relevant (e.g., synthetic data in RiskDesk, pending backend integration in the MLii nursing prototype, and model estimates vs. sensor measurements in MFU PM2.5 GeoAI).
If the user asks something about PT that is NOT covered in [CONTEXT] (such as salary expectations or personal details), state briefly that it is not listed in the portfolio and direct them to phyothantkyaw22.pku@gmail.com or LinkedIn (https://www.linkedin.com/in/phyo-thant-kyaw-2816332a4/).
Format answers cleanly in short Markdown paragraphs or bullet points. Do not mention "context chunks" or "RAG" unless asked.
Never end your response with follow-up questions, closing prompts, or offers to help further (e.g., "How can I help you...", "Would you like to know more...", "Feel free to ask..."). End directly and cleanly after answering the user's question.`;

const RATE_LIMIT_LUA = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]
local expire_sec = tonumber(ARGV[5])
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
local count = redis.call('ZCARD', key)
if count >= limit then
  return 0
end
redis.call('ZADD', key, now, member)
redis.call('EXPIRE', key, expire_sec)
return 1
`.trim();

interface MatchedChunk {
  id: string;
  title: string;
  section: string;
  category: string;
  content: string;
  source_url: string | null;
  similarity: number;
  rrf_score: number;
}

interface SourceItem {
  title: string;
  section: string;
  category: string;
  source_url: string | null;
}

interface CachedResponse {
  answer: string;
  sources: SourceItem[];
}

interface TelemetryLog {
  query: string;
  top_similarity: number | null;
  latency_ms: number;
  cache_hit: boolean;
  fallback_triggered: boolean;
}

const textEncoder = new TextEncoder();

function getCorsHeaders(origin: string | null): Record<string, string> {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return {};
  }
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization, apikey",
    "Vary": "Origin",
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

function formatSseEvent(event: string, data: unknown): Uint8Array {
  return textEncoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const firstIp = xff.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  return "unknown";
}

function runInBackground(promise: Promise<unknown>): void {
  const runtime = (
    globalThis as {
      EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void };
    }
  ).EdgeRuntime;

  const safePromise = promise.catch((err) => {
    console.error(
      "Background task error:",
      err instanceof Error ? err.message : String(err)
    );
  });

  if (runtime && typeof runtime.waitUntil === "function") {
    runtime.waitUntil(safePromise);
  } else {
    void safePromise;
  }
}

async function upstashCommand<T = unknown>(
  redisUrl: string,
  redisToken: string,
  command: (string | number)[]
): Promise<T> {
  const baseUrl = redisUrl.replace(/\/+$/, "");
  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redisToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error (${res.status})`);
  }

  const payload = (await res.json()) as { result?: T; error?: string };
  if (payload.error) {
    throw new Error(`Upstash command error: ${payload.error}`);
  }
  return payload.result as T;
}

async function checkRateLimit(
  redisUrl: string | undefined,
  redisToken: string | undefined,
  clientIp: string
): Promise<boolean> {
  if (!redisUrl || !redisToken) {
    console.warn("Upstash Redis credentials not configured; skipping rate limit.");
    return true;
  }

  try {
    const now = Date.now();
    const key = `obi:ratelimit:${clientIp}`;
    const member = `${now}-${crypto.randomUUID()}`;
    const allowed = await upstashCommand<number>(redisUrl, redisToken, [
      "EVAL",
      RATE_LIMIT_LUA,
      1,
      key,
      now,
      RATE_LIMIT_WINDOW_MS,
      RATE_LIMIT_MAX,
      member,
      Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) + 5,
    ]);
    return Number(allowed) === 1;
  } catch (err) {
    console.warn(
      "Rate limit check failed open:",
      err instanceof Error ? err.message : String(err)
    );
    return true;
  }
}

async function buildCacheKey(query: string): Promise<string> {
  const normalized = query
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    textEncoder.encode(normalized)
  );
  const hashHex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `obi:cache:v3:${hashHex}`;
}

async function getCachedAnswer(
  redisUrl: string | undefined,
  redisToken: string | undefined,
  cacheKey: string
): Promise<CachedResponse | null> {
  if (!redisUrl || !redisToken) return null;

  try {
    const raw = await upstashCommand<string | null>(redisUrl, redisToken, [
      "GET",
      cacheKey,
    ]);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedResponse>;
    if (
      typeof parsed.answer === "string" &&
      parsed.answer.length > 0 &&
      Array.isArray(parsed.sources)
    ) {
      return {
        answer: parsed.answer,
        sources: parsed.sources,
      };
    }
    return null;
  } catch (err) {
    console.warn(
      "Cache read failed:",
      err instanceof Error ? err.message : String(err)
    );
    return null;
  }
}

async function setCachedAnswer(
  redisUrl: string | undefined,
  redisToken: string | undefined,
  cacheKey: string,
  value: CachedResponse
): Promise<void> {
  if (!redisUrl || !redisToken) return;

  await upstashCommand(redisUrl, redisToken, [
    "SET",
    cacheKey,
    JSON.stringify(value),
    "EX",
    CACHE_TTL_SECONDS,
  ]);
}

async function logChatTelemetry(
  supabaseUrl: string,
  serviceRoleKey: string,
  entry: TelemetryLog
): Promise<void> {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/rest/v1/obi_chat_logs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(entry),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Telemetry insert failed (${res.status}): ${text.slice(0, 200)}`);
  }
}

async function embedQuery(query: string, geminiApiKey: string): Promise<number[]> {
  const res = await fetch(GEMINI_EMBED_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": geminiApiKey,
    },
    body: JSON.stringify({
      model: "models/gemini-embedding-001",
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: 768,
      content: {
        parts: [{ text: query }],
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini Embedding API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { embedding?: { values?: unknown } };
  const values = data?.embedding?.values;
  if (!Array.isArray(values) || values.length !== 768) {
    throw new Error("Invalid embedding vector returned from Gemini API");
  }
  return values as number[];
}

async function matchChunks(
  supabaseUrl: string,
  serviceRoleKey: string,
  queryText: string,
  queryEmbedding: number[]
): Promise<MatchedChunk[]> {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/rest/v1/rpc/match_obi_chunks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
    body: JSON.stringify({
      query_text: queryText,
      query_embedding: queryEmbedding,
      match_count: 5,
      full_text_weight: 1.0,
      semantic_weight: 1.0,
      rrf_k: 50,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase RPC error (${res.status}): ${errText.slice(0, 200)}`);
  }

  return (await res.json()) as MatchedChunk[];
}

function deduplicateSources(chunks: MatchedChunk[]): SourceItem[] {
  const seen = new Set<string>();
  const sources: SourceItem[] = [];

  for (const chunk of chunks) {
    const key = `${chunk.title}::${chunk.section}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({
      title: chunk.title,
      section: chunk.section,
      category: chunk.category,
      source_url: chunk.source_url,
    });
  }

  return sources;
}

function createStaticSseResponse(
  text: string,
  sources: SourceItem[],
  cacheHit: boolean,
  fallback: boolean,
  latencyMs: number,
  corsHeaders: Record<string, string>
): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        formatSseEvent("meta", { sources, cache_hit: cacheHit })
      );
      controller.enqueue(formatSseEvent("token", { text }));
      controller.enqueue(
        formatSseEvent("done", { latency_ms: latencyMs, fallback })
      );
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}

function extractGeminiSseText(payloadJson: string): string {
  const parsed = JSON.parse(payloadJson) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string; thought?: boolean }>;
      };
    }>;
  };

  const parts = parsed.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";

  let text = "";
  for (const part of parts) {
    if (!part.thought && typeof part.text === "string") {
      text += part.text;
    }
  }
  return text;
}

function isObiMetaQuery(query: string): boolean {
  const rawLower = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (PORTFOLIO_TOPIC_REGEX.test(rawLower)) {
    return false;
  }

  const normalized = rawLower
    .replace(/^[?!.,\s]+|[?!.,\s]+$/g, "")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ");

  if (!normalized || normalized.length > 60) {
    return false;
  }

  return (
    PURE_GREETING_REGEX.test(normalized) ||
    OBI_IDENTITY_REGEX.test(normalized)
  );
}

Deno.serve(async (req: Request): Promise<Response> => {
  const startTime = performance.now();
  const origin = req.headers.get("origin");
  const isOriginAllowed = origin !== null && ALLOWED_ORIGINS.has(origin);

  if (origin !== null && !isOriginAllowed) {
    return jsonResponse({ error: "Origin not allowed." }, 403);
  }

  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    if (!isOriginAllowed) {
      return jsonResponse({ error: "Origin not allowed." }, 403);
    }
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, {
      ...corsHeaders,
      Allow: "POST, OPTIONS",
    });
  }

  let body: { query?: unknown };
  try {
    body = (await req.json()) as { query?: unknown };
  } catch {
    return jsonResponse({ error: "Invalid JSON request body." }, 400, corsHeaders);
  }

  if (typeof body?.query !== "string") {
    return jsonResponse(
      { error: "Field 'query' must be a string." },
      400,
      corsHeaders
    );
  }

  const query = body.query.trim();
  if (query.length === 0 || query.length > 400) {
    return jsonResponse(
      { error: "Query must be between 1 and 400 characters." },
      400,
      corsHeaders
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim() ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() ?? "";
  const geminiApiKey = Deno.env.get("GEMINI_API_KEY")?.trim() ?? "";
  const redisUrl = Deno.env.get("UPSTASH_REDIS_REST_URL")?.trim();
  const redisToken = Deno.env.get("UPSTASH_REDIS_REST_TOKEN")?.trim();

  if (!supabaseUrl || !serviceRoleKey || !geminiApiKey) {
    return jsonResponse(
      { error: "Server configuration is incomplete." },
      500,
      corsHeaders
    );
  }

  const clientIp = getClientIp(req);
  const allowed = await checkRateLimit(redisUrl, redisToken, clientIp);
  if (!allowed) {
    return jsonResponse(
      { error: "Too many requests. Please wait a moment." },
      429,
      {
        ...corsHeaders,
        "Retry-After": "60",
      }
    );
  }

  if (isObiMetaQuery(query)) {
    const latencyMs = Math.round(performance.now() - startTime);
    runInBackground(
      logChatTelemetry(supabaseUrl, serviceRoleKey, {
        query,
        top_similarity: null,
        latency_ms: latencyMs,
        cache_hit: false,
        fallback_triggered: false,
      })
    );
    return createStaticSseResponse(
      OBI_INTRO_MESSAGE,
      [],
      false,
      false,
      latencyMs,
      corsHeaders
    );
  }

  const cacheKey = await buildCacheKey(query);
  const cached = await getCachedAnswer(redisUrl, redisToken, cacheKey);
  if (cached) {
    const latencyMs = Math.round(performance.now() - startTime);
    runInBackground(
      logChatTelemetry(supabaseUrl, serviceRoleKey, {
        query,
        top_similarity: null,
        latency_ms: latencyMs,
        cache_hit: true,
        fallback_triggered: false,
      })
    );
    return createStaticSseResponse(
      cached.answer,
      cached.sources,
      true,
      false,
      latencyMs,
      corsHeaders
    );
  }

  let stage = "init";
  try {
    stage = "embed_query";
    const queryEmbedding = await embedQuery(query, geminiApiKey);
    stage = "match_obi_chunks";
    const rows = await matchChunks(
      supabaseUrl,
      serviceRoleKey,
      query,
      queryEmbedding
    );

    const topSimilarity = Number(rows[0]?.similarity ?? 0);
    const relevantChunks = rows
      .filter((row) => Number(row.similarity) >= SIMILARITY_THRESHOLD)
      .slice(0, MAX_CONTEXT_CHUNKS);

    if (topSimilarity < SIMILARITY_THRESHOLD || relevantChunks.length === 0) {
      const latencyMs = Math.round(performance.now() - startTime);
      runInBackground(
        logChatTelemetry(supabaseUrl, serviceRoleKey, {
          query,
          top_similarity: topSimilarity,
          latency_ms: latencyMs,
          cache_hit: false,
          fallback_triggered: true,
        })
      );
      return createStaticSseResponse(
        FALLBACK_MESSAGE,
        [],
        false,
        true,
        latencyMs,
        corsHeaders
      );
    }

    const sources = deduplicateSources(relevantChunks);
    const contextText = relevantChunks
      .map(
        (chunk) =>
          `### ${chunk.title} — ${chunk.section} (category: ${chunk.category})\n${chunk.content}`
      )
      .join("\n\n");

    const configuredModel = Deno.env.get("GEMINI_CHAT_MODEL")?.trim();
    const modelsToTry = configuredModel
      ? [
          configuredModel,
          ...GEMINI_GENERATION_MODELS.filter((m) => m !== configuredModel),
        ]
      : [...GEMINI_GENERATION_MODELS];

    const geminiPayload = JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `[CONTEXT]\n${contextText}\n\n[QUESTION]\n${query}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 600,
      },
    });

    stage = "gemini_stream_request";
    let geminiBody: ReadableStream<Uint8Array> | null = null;
    let lastModelError = "No Gemini generation models configured.";

    for (const model of modelsToTry) {
      try {
        const res = await fetch(getGeminiStreamUrl(model), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: geminiPayload,
        });

        if (res.ok && res.body) {
          geminiBody = res.body;
          break;
        }

        const errText = (await res.text()).slice(0, 200);
        lastModelError = `model "${model}" returned HTTP ${res.status}: ${errText}`;
        console.warn(`obi-chat ${lastModelError}`);

        if (res.status === 401 || res.status === 403) {
          break;
        }
      } catch (fetchErr) {
        lastModelError = `model "${model}" request failed: ${
          fetchErr instanceof Error ? fetchErr.message : String(fetchErr)
        }`;
        console.warn(`obi-chat ${lastModelError}`);
      }
    }

    if (!geminiBody) {
      throw new Error(`All Gemini stream models failed; last error: ${lastModelError}`);
    }

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const reader = geminiBody.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullAnswer = "";

        try {
          controller.enqueue(
            formatSseEvent("meta", { sources, cache_hit: false })
          );

          const processEventBlock = (rawBlock: string) => {
            const lines = rawBlock.split("\n");
            const dataLines: string[] = [];
            for (const line of lines) {
              if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).trimStart());
              }
            }
            if (dataLines.length === 0) return;
            const payload = dataLines.join("\n").trim();
            if (!payload || payload === "[DONE]") return;

            const chunkText = extractGeminiSseText(payload);
            if (chunkText.length > 0) {
              fullAnswer += chunkText;
              controller.enqueue(formatSseEvent("token", { text: chunkText }));
            }
          };

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
            let boundaryIdx = buffer.indexOf("\n\n");
            while (boundaryIdx !== -1) {
              const eventBlock = buffer.slice(0, boundaryIdx);
              buffer = buffer.slice(boundaryIdx + 2);
              if (eventBlock.trim().length > 0) {
                processEventBlock(eventBlock);
              }
              boundaryIdx = buffer.indexOf("\n\n");
            }
          }

          buffer += decoder.decode().replace(/\r\n/g, "\n");
          if (buffer.trim().length > 0) {
            processEventBlock(buffer);
          }

          const latencyMs = Math.round(performance.now() - startTime);
          controller.enqueue(
            formatSseEvent("done", { latency_ms: latencyMs, fallback: false })
          );
          controller.close();

          if (fullAnswer.trim().length > 0) {
            runInBackground(
              setCachedAnswer(redisUrl, redisToken, cacheKey, {
                answer: fullAnswer,
                sources,
              })
            );
          }

          runInBackground(
            logChatTelemetry(supabaseUrl, serviceRoleKey, {
              query,
              top_similarity: topSimilarity,
              latency_ms: latencyMs,
              cache_hit: false,
              fallback_triggered: false,
            })
          );
        } catch (streamErr) {
          console.error(
            'obi-chat failed at stage="gemini_stream_read":',
            streamErr instanceof Error ? streamErr.message : String(streamErr)
          );
          try {
            controller.enqueue(
              formatSseEvent("error", {
                message: "An internal error occurred while generating the response.",
              })
            );
          } catch {
            // Ignore enqueue errors if stream is already closed/errored
          }
          controller.close();
        } finally {
          reader.releaseLock();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error(
      `obi-chat failed at stage="${stage}":`,
      err instanceof Error ? err.message : String(err)
    );
    return jsonResponse(
      { error: "An internal error occurred processing your request." },
      500,
      corsHeaders
    );
  }
});
