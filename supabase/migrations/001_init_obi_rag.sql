-- 1. Enable pgvector
create extension if not exists vector;

-- 2. Obi Knowledge Base chunks table
create table if not exists public.obi_chunks (
  id text primary key,
  title text not null,
  section text not null,
  category text not null check (category in ('profile', 'experience', 'project', 'skills', 'education', 'faq')),
  content text not null,
  source_url text,
  embedding vector(768),
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(section, '') || ' ' || coalesce(content, ''))
  ) stored,
  updated_at timestamptz default now()
);

-- Indexes for fast hybrid retrieval
create index if not exists obi_chunks_embedding_idx
  on public.obi_chunks using hnsw (embedding vector_cosine_ops);

create index if not exists obi_chunks_fts_idx
  on public.obi_chunks using gin (fts);

-- 3. Obi Telemetry table
create table if not exists public.obi_chat_logs (
  id bigint generated always as identity primary key,
  query text not null,
  top_similarity float,
  latency_ms int,
  cache_hit boolean default false,
  fallback_triggered boolean default false,
  created_at timestamptz default now()
);

-- Lock down direct public access (Edge Function uses service_role key)
alter table public.obi_chunks enable row level security;
alter table public.obi_chat_logs enable row level security;

-- 4. Hybrid Search (Vector + Full-Text with Reciprocal Rank Fusion)
create or replace function public.match_obi_chunks(
  query_text text,
  query_embedding vector(768),
  match_count int default 5,
  full_text_weight float default 1.0,
  semantic_weight float default 1.0,
  rrf_k int default 50
)
returns table (
  id text,
  title text,
  section text,
  category text,
  content text,
  source_url text,
  similarity float,
  rrf_score float
)
language sql
as $$
with full_text as (
  select
    oc.id,
    row_number() over (order by ts_rank_cd(oc.fts, websearch_to_tsquery('english', query_text)) desc) as rank_ix
  from public.obi_chunks oc
  where oc.fts @@ websearch_to_tsquery('english', query_text)
  order by rank_ix
  limit least(match_count, 20) * 2
),
semantic as (
  select
    oc.id,
    1 - (oc.embedding <=> query_embedding) as sim,
    row_number() over (order by oc.embedding <=> query_embedding) as rank_ix
  from public.obi_chunks oc
  where oc.embedding is not null
  order by rank_ix
  limit least(match_count, 20) * 2
)
select
  oc.id,
  oc.title,
  oc.section,
  oc.category,
  oc.content,
  oc.source_url,
  coalesce(semantic.sim, 0.0) as similarity,
  (
    coalesce(1.0 / (rrf_k + full_text.rank_ix), 0.0) * full_text_weight +
    coalesce(1.0 / (rrf_k + semantic.rank_ix), 0.0) * semantic_weight
  ) as rrf_score
from full_text
full outer join semantic on full_text.id = semantic.id
join public.obi_chunks oc on coalesce(full_text.id, semantic.id) = oc.id
order by rrf_score desc
limit least(match_count, 20);
$$;
