-- Organizations
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  mp_access_token text,
  mp_webhook_secret text,
  created_at timestamptz default now()
);

create table if not exists org_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text default 'admin',
  created_at timestamptz default now(),
  unique(org_id, user_id)
);

alter table organizations enable row level security;
alter table org_members enable row level security;

-- Helper function para RLS
create or replace function get_user_org_id() returns uuid as $$
  select org_id from org_members where user_id = auth.uid() limit 1;
$$ language sql stable security definer;

-- Add org_id a tablas core
alter table clients add column if not exists org_id uuid references organizations(id);
alter table subscriptions add column if not exists org_id uuid references organizations(id);
alter table business_config add column if not exists org_id uuid references organizations(id);
alter table bank_config add column if not exists org_id uuid references organizations(id);
alter table inventory_items add column if not exists org_id uuid references organizations(id);
alter table pickup_points add column if not exists org_id uuid references organizations(id);
alter table roast_batches add column if not exists org_id uuid references organizations(id);

-- Org default para datos existentes
insert into organizations (id, name, slug)
values ('00000000-0000-0000-0000-000000000001', 'Default', 'default')
on conflict (slug) do nothing;

-- Migrar datos existentes al org default
update clients set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;
update subscriptions set org_id = (select org_id from clients where clients.id = subscriptions.client_id) where org_id is null;
update business_config set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;
update bank_config set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;
update inventory_items set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;
update pickup_points set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;
update roast_batches set org_id = '00000000-0000-0000-0000-000000000001' where org_id is null;

-- Asignar usuarios existentes al org default
insert into org_members (org_id, user_id)
select '00000000-0000-0000-0000-000000000001', id from auth.users
on conflict (org_id, user_id) do nothing;

-- RLS organizations
create policy "members see own org" on organizations
  for select using (id = get_user_org_id());
create policy "members update own org" on organizations
  for update using (id = get_user_org_id());

-- RLS org_members
create policy "see own org members" on org_members
  for select using (org_id = get_user_org_id());
create policy "insert own org members" on org_members
  for insert with check (org_id = get_user_org_id());

-- RLS actualizado en tablas core (reemplazar "auth users only")
drop policy if exists "auth users only" on clients;
create policy "org members only" on clients
  for all using (org_id = get_user_org_id());

drop policy if exists "auth users only" on subscriptions;
create policy "org members only" on subscriptions
  for all using (org_id = get_user_org_id());

drop policy if exists "auth users only" on payments;
create policy "org members only" on payments
  for all using (
    exists (select 1 from subscriptions s where s.id = payments.subscription_id and s.org_id = get_user_org_id())
  );

drop policy if exists "auth users only" on shipments;
create policy "org members only" on shipments
  for all using (
    exists (select 1 from subscriptions s where s.id = shipments.subscription_id and s.org_id = get_user_org_id())
  );

drop policy if exists "auth users only" on business_config;
create policy "org members only" on business_config
  for all using (org_id = get_user_org_id());

drop policy if exists "auth users only" on bank_config;
create policy "org members only" on bank_config
  for all using (org_id = get_user_org_id());

drop policy if exists "auth users only" on inventory_items;
create policy "org members only" on inventory_items
  for all using (org_id = get_user_org_id());

drop policy if exists "auth users only" on pickup_points;
create policy "org members only" on pickup_points
  for all using (org_id = get_user_org_id());
