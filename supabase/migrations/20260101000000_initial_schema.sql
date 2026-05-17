-- momotostadores backoffice — Schema SQL para Supabase
-- Correr en el SQL Editor de Supabase

-- clients
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  street text,
  neighborhood text,
  city text,
  province text,
  postal_code text,
  delivery_notes text,
  internal_notes text,
  created_at timestamptz default now()
);

-- subscriptions
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  weight text check (weight in ('250g','500g','1kg')),
  grind_type text check (grind_type in ('grano','espresso','filtro','aeropress','prensa')),
  frequency text default 'monthly',
  price integer not null,
  status text default 'pending' check (status in ('pending','active','paused','failed','cancelled')),
  mp_preapproval_id text,
  mp_link text,
  first_payment_date timestamptz,
  next_payment_date timestamptz,
  next_shipping_date timestamptz,
  created_at timestamptz default now()
);

-- payments
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references subscriptions(id) on delete cascade,
  amount integer not null,
  status text check (status in ('paid','failed','pending')),
  payment_date timestamptz,
  mp_payment_id text,
  card_last_four text
);

-- shipments
create table if not exists shipments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references subscriptions(id) on delete cascade,
  status text default 'preparing' check (status in ('preparing','shipped','delivered')),
  tracking_number text,
  carrier text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz default now()
);

-- Row Level Security
alter table clients enable row level security;
alter table subscriptions enable row level security;
alter table payments enable row level security;
alter table shipments enable row level security;

-- Policies: solo usuarios autenticados
create policy "auth users only" on clients
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on subscriptions
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on payments
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on shipments
  for all using (auth.role() = 'authenticated');

-- Índices útiles
create index if not exists idx_subscriptions_client_id on subscriptions(client_id);
create index if not exists idx_subscriptions_status on subscriptions(status);
create index if not exists idx_subscriptions_next_shipping on subscriptions(next_shipping_date);
create index if not exists idx_payments_subscription_id on payments(subscription_id);
create index if not exists idx_shipments_subscription_id on shipments(subscription_id);
