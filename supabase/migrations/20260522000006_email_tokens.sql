-- Pending signups: almacena solicitudes de registro hasta que se confirma el email
create table if not exists pending_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  business_name text not null,
  slug text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  confirmed_at timestamptz,
  created_at timestamptz default now()
);

create index on pending_signups (token_hash);
create index on pending_signups (email);

-- Team invitations: invitaciones pendientes a usuarios del equipo
create table if not exists team_invitations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  email text not null,
  role text not null default 'usuario',
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  invited_by uuid references auth.users(id),
  created_at timestamptz default now(),
  unique(org_id, email)
);

create index on team_invitations (token_hash);
create index on team_invitations (org_id);

-- RLS: solo service role accede (las rutas API usan admin client)
alter table pending_signups enable row level security;
alter table team_invitations enable row level security;
