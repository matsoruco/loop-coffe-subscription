create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  label text not null,
  price integer not null,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now(),
  unique(org_id, label)
);

alter table plans enable row level security;
create policy "org members only" on plans
  for all using (org_id = get_user_org_id());

-- Eliminar CHECK constraint en subscriptions.weight
alter table subscriptions drop constraint if exists subscriptions_weight_check;

-- Agregar plan_id a subscriptions
alter table subscriptions add column if not exists plan_id uuid references plans(id);

-- Migrar plan_prices existentes a plans
insert into plans (org_id, label, price, sort_order)
select
  '00000000-0000-0000-0000-000000000001',
  weight,
  price,
  case weight when '250g' then 1 when '500g' then 2 when '1kg' then 3 else 99 end
from plan_prices
on conflict (org_id, label) do nothing;

-- Fallback si plan_prices está vacío
insert into plans (org_id, label, price, sort_order)
values
  ('00000000-0000-0000-0000-000000000001', '250g', 8500, 1),
  ('00000000-0000-0000-0000-000000000001', '500g', 15000, 2),
  ('00000000-0000-0000-0000-000000000001', '1kg', 27000, 3)
on conflict (org_id, label) do nothing;

-- Linkear suscripciones existentes a planes por weight=label
update subscriptions s
set plan_id = p.id
from plans p
where p.org_id = '00000000-0000-0000-0000-000000000001'
  and p.label = s.weight
  and s.plan_id is null;
