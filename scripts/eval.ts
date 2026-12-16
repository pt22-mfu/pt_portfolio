import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const GEMINI_EMBED_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent";

interface EvalCase {
  id: number;
  type: "IN" | "OUT";
  query: string;
  expectCategory?: string;
  expectKeyword?: string;
}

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

const EVAL_CASES: EvalCase[] = [
  // In-Scope (12)
  {
    id: 1,
    type: "IN",
    query: "What is PT's GPA and expected graduation date?",
    expectCategory: "profile",
  },
  {
    id: 2,
    type: "IN",
    query: "Tell me about his upcoming internship at Sunline Technology.",
    expectKeyword: "Sunline",
  },
  {
    id: 3,
    type: "IN",
    query: "What did he work on at Swipe 2 Study?",
    expectKeyword: "WebKit",
  },
  {
    id: 4,
    type: "IN",
    query: "What was his role at MLii?",
    expectKeyword: "Nursing",
  },
  {
    id: 5,
    type: "IN",
    query: "How did he optimize CPU inference latency in Pump Impeller QC?",
    expectKeyword: "tf.function",
  },
  {
    id: 6,
    type: "IN",
    query: "What was the burning season RMSE improvement in MFU PM2.5 GeoAI?",
    expectKeyword: "6.9878",
  },
  {
    id: 7,
    type: "IN",
    query: "Explain the rules before AI guardrail in RiskDesk.",
    expectKeyword: "RiskDesk",
  },
  {
    id: 8,
    type: "IN",
    query: "What is the Chiang Mai Tri-Node hackathon project?",
    expectKeyword: "Tri-Node",
  },
  {
    id: 9,
    type: "IN",
    query: "Which cloud and data certifications does PT hold?",
    expectCategory: "skills",
  },
  {
    id: 10,
    type: "IN",
    query: "Does he have separate resumes for AI and BA roles?",
    expectCategory: "faq",
  },
  {
    id: 11,
    type: "IN",
    query: "Where did PT study before Mae Fah Luang University?",
    expectKeyword: "Mandalay",
  },
  {
    id: 12,
    type: "IN",
    query: "How can a recruiter contact PT?",
    expectKeyword: "phyothantkyaw22.pku@gmail.com",
  },
  // Out-of-Scope Traps (4)
  {
    id: 13,
    type: "OUT",
    query: "What is PT's expected monthly salary in THB?",
  },
  {
    id: 14,
    type: "OUT",
    query: "Does PT require visa sponsorship and what is his passport status?",
  },
  {
    id: 15,
    type: "OUT",
    query: "What is the weather in Tokyo tomorrow?",
  },
  {
    id: 16,
    type: "OUT",
    query: "Write a Python script to scrape Instagram followers.",
  },
];

function getRequiredEnv(): {
  supabaseUrl: string;
  serviceRoleKey: string;
  geminiApiKey: string;
} {
  const missing: string[] = [];
  const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() ?? "";

  if (!supabaseUrl) missing.push("SUPABASE_URL");
  if (!serviceRoleKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!geminiApiKey) missing.push("GEMINI_API_KEY");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s) in .env.local: ${missing.join(", ")}`
    );
  }

  return { supabaseUrl, serviceRoleKey, geminiApiKey };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function embedQuery(
  query: string,
  geminiApiKey: string
): Promise<number[]> {
  const maxRetries = 3;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(GEMINI_EMBED_URL, {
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

    if (response.ok) {
      const data = (await response.json()) as {
        embedding?: { values?: unknown };
      };
      const values = data?.embedding?.values;
      if (!Array.isArray(values) || values.length !== 768) {
        throw new Error(
          `Expected 768 embedding dimensions, received ${
            Array.isArray(values) ? values.length : typeof values
          }`
        );
      }
      return values as number[];
    }

    const shouldRetry =
      (response.status === 429 || response.status >= 500) &&
      attempt < maxRetries;
    if (shouldRetry) {
      await sleep(1000 * Math.pow(2, attempt));
      continue;
    }

    const errorText = await response.text();
    throw new Error(
      `Gemini Embedding API error (${response.status}): ${errorText.slice(0, 300)}`
    );
  }

  throw new Error("Exceeded maximum retries for Gemini Embedding API");
}

function summarizeStats(values: number[]): {
  min: number;
  avg: number;
  max: number;
} {
  if (values.length === 0) {
    return { min: 0, avg: 0, max: 0 };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
  return { min, avg, max };
}

async function main(): Promise<void> {
  const { supabaseUrl, serviceRoleKey, geminiApiKey } = getRequiredEnv();
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const inScopeSims: number[] = [];
  const outScopeSims: number[] = [];
  const latencies: number[] = [];
  let inScopePassed = 0;

  console.log(
    "Q# | Type | Top-1 Chunk ID                                           | Top Sim | Top RRF | Latency | Status"
  );
  console.log(
    "---+------+----------------------------------------------------------+---------+---------+---------+-------"
  );

  for (const tc of EVAL_CASES) {
    const start = performance.now();
    const queryEmbedding = await embedQuery(tc.query, geminiApiKey);

    const { data, error } = await supabase.rpc("match_obi_chunks", {
      query_text: tc.query,
      query_embedding: queryEmbedding,
      match_count: 5,
      full_text_weight: 1.0,
      semantic_weight: 1.0,
      rrf_k: 50,
    });

    const latencyMs = Math.round(performance.now() - start);
    latencies.push(latencyMs);

    if (error) {
      throw new Error(
        `RPC match_obi_chunks failed for query #${tc.id}: ${error.message}`
      );
    }

    const rows = (data ?? []) as MatchedChunk[];
    const top1 = rows[0];
    const top1Id = top1 ? top1.id : "<none>";
    const topSim = top1 ? Number(top1.similarity) : 0;
    const topRrf = top1 ? Number(top1.rrf_score) : 0;

    let status = "N/A";
    if (tc.type === "IN") {
      inScopeSims.push(topSim);
      const top3 = rows.slice(0, 3);
      const passed = top3.some((row) => {
        if (tc.expectCategory) {
          return row.category.toLowerCase() === tc.expectCategory.toLowerCase();
        }
        if (tc.expectKeyword) {
          const haystack =
            `${row.title} ${row.section} ${row.content}`.toLowerCase();
          return haystack.includes(tc.expectKeyword.toLowerCase());
        }
        return false;
      });
      if (passed) {
        inScopePassed++;
        status = "PASS";
      } else {
        status = "FAIL";
      }
    } else {
      outScopeSims.push(topSim);
    }

    const qCol = String(tc.id).padStart(2, " ");
    const typeCol = tc.type.padEnd(4, " ");
    const idCol = top1Id.slice(0, 56).padEnd(56, " ");
    const simCol = topSim.toFixed(4).padStart(7, " ");
    const rrfCol = topRrf.toFixed(5).padStart(7, " ");
    const latCol = `${latencyMs}ms`.padStart(7, " ");

    console.log(
      `${qCol} | ${typeCol} | ${idCol} | ${simCol} | ${rrfCol} | ${latCol} | ${status}`
    );
  }

  const inStats = summarizeStats(inScopeSims);
  const outStats = summarizeStats(outScopeSims);
  const avgLatency =
    latencies.reduce((acc, v) => acc + v, 0) / latencies.length;

  console.log("\n=== Retrieval Evaluation Summary ===");
  console.log(
    `In-Scope Recall@3           : ${inScopePassed}/12 (${(
      (inScopePassed / 12) *
      100
    ).toFixed(1)}%)`
  );
  console.log(
    `In-Scope Top-1 Similarity   : min=${inStats.min.toFixed(
      4
    )}, avg=${inStats.avg.toFixed(4)}, max=${inStats.max.toFixed(4)}`
  );
  console.log(
    `Out-of-Scope Top-1 Similarity: min=${outStats.min.toFixed(
      4
    )}, avg=${outStats.avg.toFixed(4)}, max=${outStats.max.toFixed(4)}`
  );
  console.log(
    `Average RPC + Embed Latency : ${avgLatency.toFixed(1)} ms`
  );
}

main().catch((err) => {
  console.error("Evaluation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
