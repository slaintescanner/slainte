create table if not exists public.nura_additives (
  e_number text primary key,
  name text not null,
  category text not null,
  functional_class text not null,
  nura_attention_score integer not null check (nura_attention_score between 0 and 100),
  nura_attention_band text not null,
  nura_score_definition text not null default 'Editorial NURA attention profile (0-100; higher = lower consumer attention). Not a toxicology, safety, health or regulatory score.',
  flags text,
  review_level text not null,
  eu_food_status text not null,
  regulatory_note text,
  context_required boolean not null default true,
  lookup_key text not null unique,
  e_number_spaced text,
  lookup_aliases text,
  plain_english_explanation text,
  fact_confidence text not null default 'high',
  nura_editorial_confidence text not null default 'high',
  ai_allowed_claims text not null default 'Explain function, presence, regulatory status and listed NURA flags. Do not infer toxicity, disease risk, or health benefit from the NURA attention score.',
  ai_prohibited_claims text not null default 'Do not call an additive toxic, carcinogenic, dangerous, safe, healthy or unhealthy unless that precise claim is supported by an authoritative source for the relevant exposure context.',
  source_primary text not null default 'European Commission Union List / Regulation (EC) No 1333/2008',
  source_crosscheck text default 'Food Safety Authority of Ireland (FSAI) E-number list',
  last_reviewed date default '2026-08-28'
);

grant select on public.nura_additives to anon;
grant select on public.nura_additives to authenticated;
grant all on public.nura_additives to service_role;

alter table public.nura_additives enable row level security;

create policy nura_additives_select_public on public.nura_additives
  for select to anon, authenticated using (true);

create index if not exists idx_nura_additives_class on public.nura_additives(functional_class);
create index if not exists idx_nura_additives_attention on public.nura_additives(nura_attention_score);
create index if not exists idx_nura_additives_status on public.nura_additives(eu_food_status);