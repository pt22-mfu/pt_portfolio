export const OBI_CHAT_URL =
  import.meta.env.VITE_OBI_CHAT_URL ||
  "https://rypexryyxzvtmagcfxqf.supabase.co/functions/v1/obi-chat";

export interface ObiSource {
  title: string;
  section: string;
  category: string;
  source_url: string | null;
}

export interface ObiMetaEvent {
  sources: ObiSource[];
  cache_hit: boolean;
}

export interface ObiTokenEvent {
  text: string;
}

export interface ObiDoneEvent {
  latency_ms: number;
  fallback: boolean;
}

export interface ObiErrorEvent {
  message: string;
}

export interface ObiStreamHandlers {
  onMeta?: (meta: ObiMetaEvent) => void;
  onToken?: (token: ObiTokenEvent) => void;
  onDone?: (done: ObiDoneEvent) => void;
  onError?: (error: ObiErrorEvent) => void;
}

export class ObiClientError extends Error {
  status?: number;
  retryable: boolean;

  constructor(message: string, status?: number, retryable = true) {
    super(message);
    this.name = "ObiClientError";
    this.status = status;
    this.retryable = retryable;
  }
}

function dispatchSseBlock(rawBlock: string, handlers: ObiStreamHandlers): void {
  const lines = rawBlock.split("\n");
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return;
  const payloadText = dataLines.join("\n").trim();
  if (!payloadText) return;

  let parsed: unknown;
  try {
    parsed = JSON.parse(payloadText);
  } catch {
    return;
  }

  switch (eventName) {
    case "meta":
      handlers.onMeta?.(parsed as ObiMetaEvent);
      break;
    case "token":
      handlers.onToken?.(parsed as ObiTokenEvent);
      break;
    case "done":
      handlers.onDone?.(parsed as ObiDoneEvent);
      break;
    case "error":
      handlers.onError?.(parsed as ObiErrorEvent);
      break;
    default:
      break;
  }
}

export async function streamObiChat(
  query: string,
  handlers: ObiStreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(OBI_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ query }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ObiClientError(
      "Unable to reach Obi. Check your connection and try again.",
      undefined,
      true
    );
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new ObiClientError(
        "Too many requests — please wait a moment and try again.",
        429,
        true
      );
    }

    if (response.status === 400) {
      let message = "Please enter a valid question (up to 400 characters).";
      try {
        const body = (await response.json()) as { error?: unknown };
        if (typeof body?.error === "string" && body.error.trim().length > 0) {
          message = body.error.trim();
        }
      } catch {
        // Use fallback 400 message
      }
      throw new ObiClientError(message, 400, true);
    }

    throw new ObiClientError(
      "Obi is temporarily unavailable — please try again in a moment.",
      response.status,
      true
    );
  }

  if (!response.body) {
    throw new ObiClientError(
      "Obi returned an empty response stream — please try again.",
      response.status,
      true
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let boundaryIdx = buffer.indexOf("\n\n");
      while (boundaryIdx !== -1) {
        const block = buffer.slice(0, boundaryIdx);
        buffer = buffer.slice(boundaryIdx + 2);
        if (block.trim().length > 0) {
          dispatchSseBlock(block, handlers);
        }
        boundaryIdx = buffer.indexOf("\n\n");
      }
    }

    buffer += decoder.decode().replace(/\r\n/g, "\n");
    if (buffer.trim().length > 0) {
      dispatchSseBlock(buffer, handlers);
    }
  } finally {
    reader.releaseLock();
  }
}
