-- Campos en business_config para página pública de suscripción
alter table business_config
  add column if not exists public_subscription_enabled boolean default false,
  add column if not exists public_subscription_path text,
  add column if not exists public_subscription_terms text;

-- Unicidad de path personalizado por org (NULL = usa raíz)
create unique index if not exists business_config_org_path_idx
  on business_config (org_id, public_subscription_path)
  where public_subscription_path is not null;

-- Tokens para el flujo de suscripción pública (código + verified token)
create table if not exists public_signup_tokens (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  email text not null,
  code_hash text not null,
  attempts int default 0,
  verified_at timestamptz,
  verified_token_hash text,
  expires_at timestamptz not null,
  ip text,
  created_at timestamptz default now()
);

create index on public_signup_tokens (org_id, email);
create index on public_signup_tokens (verified_token_hash) where verified_token_hash is not null;

alter table public_signup_tokens enable row level security;
-- Sin policies: solo service role accede (rutas API usan admin client)
