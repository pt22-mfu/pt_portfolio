import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const VALID_CATEGORIES = new Set([
  "profile",
  "experience",
  "project",
  "skills",
  "education",
  "faq",
]);

const GEMINI_EMBED_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent";

interface ChunkRecord {
  id: string;
  title: string;
  section: string;
  category: string;
  content: string;
  source_url: string;
}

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

function parseFrontmatter(raw: string, filename: string): {
  title: string;
  category: string;
  source_url: string;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Invalid or missing YAML frontmatter in ${filename}`);
  }

  const [, frontmatterBlock, body] = match;
  const fields: Record<string, string> = {};

  for (const line of frontmatterBlock.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    let value = trimmed.slice(colonIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    fields[key] = value;
  }

  const { title, category, source_url } = fields;
  if (!title || !category || !source_url) {
    throw new Error(
      `Frontmatter in ${filename} must define title, category, and source_url`
    );
  }

  if (!VALID_CATEGORIES.has(category)) {
    throw new Error(
      `Invalid category "${category}" in ${filename}. Expected one of: ${Array.from(
        VALID_CATEGORIES
      ).join(", ")}`
    );
  }

  return { title, category, source_url, body };
}

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseKnowledgeFiles(knowledgeDir: string): {
  fileCount: number;
  chunks: ChunkRecord[];
} {
  if (!fs.existsSync(knowledgeDir)) {
    throw new Error(`Knowledge directory not found: ${knowledgeDir}`);
  }

  const files = fs
    .readdirSync(knowledgeDir)
    .filter((f) => f.toLowerCase().endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    throw new Error(`No markdown files found in ${knowledgeDir}`);
  }

  const chunks: ChunkRecord[] = [];
  const seenIds = new Set<string>();

  for (const filename of files) {
    const fullPath = path.join(knowledgeDir, filename);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { title, category, source_url, body } = parseFrontmatter(raw, filename);
    const filePrefix = filename.replace(/\.md$/i, "").toLowerCase();

    const lines = body.split("\n");
    let currentSection = "";
    let currentLines: string[] = [];

    const flushSection = () => {
      if (!currentSection) return;
      const content = currentLines.join("\n").trim();
      if (!content) {
        throw new Error(
          `Empty section body for "## ${currentSection}" in ${filename}`
        );
      }

      const sectionSlug = slugifyHeading(currentSection);
      if (!sectionSlug) {
        throw new Error(
          `Could not derive valid slug for "## ${currentSection}" in ${filename}`
        );
      }

      const id = `${filePrefix}-${sectionSlug}`;
      if (seenIds.has(id)) {
        throw new Error(`Duplicate chunk ID generated: ${id}`);
      }
      seenIds.add(id);

      chunks.push({
        id,
        title,
        section: currentSection,
        category,
        content,
        source_url,
      });
    };

    for (const line of lines) {
      if (line.startsWith("## ")) {
        flushSection();
        currentSection = line.slice(3).trim();
        if (!currentSection) {
          throw new Error(`Empty H2 heading found in ${filename}`);
        }
        currentLines = [];
      } else if (currentSection) {
        currentLines.push(line);
      }
    }
    flushSection();
  }

  return { fileCount: files.length, chunks };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function embedDocument(
  text: string,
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
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: 768,
        content: {
          parts: [{ text }],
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
      const delayMs = 1000 * Math.pow(2, attempt);
      await sleep(delayMs);
      continue;
    }

    const errorText = await response.text();
    throw new Error(
      `Gemini Embedding API error (${response.status}): ${errorText.slice(0, 300)}`
    );
  }

  throw new Error("Exceeded maximum retries for Gemini Embedding API");
}

async function main(): Promise<void> {
  const startTime = performance.now();
  const { supabaseUrl, serviceRoleKey, geminiApiKey } = getRequiredEnv();
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const knowledgeDir = path.resolve(process.cwd(), "knowledge");
  const { fileCount, chunks } = parseKnowledgeFiles(knowledgeDir);
  console.log(`Parsed ${chunks.length} chunks from ${fileCount} files.`);

  const rows: Array<
    ChunkRecord & { embedding: number[]; updated_at: string }
  > = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedInput = `Title: ${chunk.title}\nSection: ${chunk.section}\n\n${chunk.content}`;
    const embedding = await embedDocument(embedInput, geminiApiKey);
    rows.push({
      id: chunk.id,
      title: chunk.title,
      section: chunk.section,
      category: chunk.category,
      content: chunk.content,
      source_url: chunk.source_url,
      embedding,
      updated_at: new Date().toISOString(),
    });
    console.log(
      `Embedded [${i + 1}/${chunks.length}] ${chunk.id} (${chunk.category})`
    );
  }

  const { error: upsertError } = await supabase
    .from("obi_chunks")
    .upsert(rows, { onConflict: "id" });

  if (upsertError) {
    throw new Error(`Supabase upsert failed: ${upsertError.message}`);
  }

  const { data: existingRows, error: selectError } = await supabase
    .from("obi_chunks")
    .select("id");

  if (selectError) {
    throw new Error(
      `Supabase fetch existing IDs failed: ${selectError.message}`
    );
  }

  const activeIds = new Set(chunks.map((c) => c.id));
  const staleIds = (existingRows ?? [])
    .map((r) => String(r.id))
    .filter((id) => !activeIds.has(id));

  if (staleIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("obi_chunks")
      .delete()
      .in("id", staleIds);
    if (deleteError) {
      throw new Error(`Supabase stale cleanup failed: ${deleteError.message}`);
    }
  }

  const elapsedMs = Math.round(performance.now() - startTime);
  console.log("\n=== Ingestion Summary ===");
  console.log(`Total files parsed : ${fileCount}`);
  console.log(`Total chunks upserted: ${rows.length}`);
  console.log(`Stale chunks removed : ${staleIds.length}`);
  console.log(`Total time           : ${elapsedMs} ms (${(elapsedMs / 1000).toFixed(2)} s)`);
}

main().catch((err) => {
  console.error("Ingestion failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
