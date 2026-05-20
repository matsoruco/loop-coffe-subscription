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
  frequency text default 'monthly' check (frequency in ('monthly','biweekly')),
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
  mp_payment_id text unique,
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

-- plan_prices: configurable pricing (overrides hardcoded PRECIOS)
create table if not exists plan_prices (
  weight text primary key check (weight in ('250g','500g','1kg')),
  price integer not null,
  updated_at timestamptz default now()
);

-- inventory_items: insumos de packaging
create table if not exists inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  stock integer not null default 0,
  min_stock integer not null default 0,
  updated_at timestamptz default now()
);

-- roast_batches: lotes de café tostado
create table if not exists roast_batches (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  perfil text,
  nivel text,
  stock_kg numeric not null default 0,
  created_at timestamptz default now()
);

-- webhook_events: idempotency log for MercadoPago webhooks
create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  mp_event_id text not null,
  type text not null,
  payload jsonb,
  processed_at timestamptz default now(),
  constraint webhook_events_mp_event_id_type_unique unique (mp_event_id, type)
);

-- Row Level Security
alter table clients enable row level security;
alter table subscriptions enable row level security;
alter table payments enable row level security;
alter table shipments enable row level security;
alter table plan_prices enable row level security;
alter table inventory_items enable row level security;
alter table roast_batches enable row level security;
alter table webhook_events enable row level security;

-- Policies: solo usuarios autenticados (excepto webhook_events que usa service role)
create policy "auth users only" on clients
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on subscriptions
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on payments
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on shipments
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on plan_prices
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on inventory_items
  for all using (auth.role() = 'authenticated');

create policy "auth users only" on roast_batches
  for all using (auth.role() = 'authenticated');

-- webhook_events: solo service_role (los webhooks usan admin client)
create policy "service role only" on webhook_events
  for all using (auth.role() = 'service_role');

-- Índices útiles
create index if not exists idx_subscriptions_client_id on subscriptions(client_id);
create index if not exists idx_subscriptions_status on subscriptions(status);
create index if not exists idx_subscriptions_next_shipping on subscriptions(next_shipping_date);
create index if not exists idx_subscriptions_next_payment on subscriptions(next_payment_date);
create index if not exists idx_payments_subscription_id on payments(subscription_id);
create index if not exists idx_shipments_subscription_id on shipments(subscription_id);
create index if not exists idx_webhook_events_mp_event_id on webhook_events(mp_event_id);

-- business_config: datos del negocio y logo
create table if not exists business_config (
  id uuid primary key default gen_random_uuid(),
  business_name text not null default 'Mi Negocio',
  tagline text,
  address text,
  phone text,
  contact_email text,
  website text,
  logo_url text,
  updated_at timestamptz default now()
);
alter table business_config enable row level security;
create policy "auth users only" on business_config
  for all using (auth.role() = 'authenticated');

-- Storage bucket para logos (ejecutar por separado en el dashboard de Supabase o via API)
-- insert into storage.buckets (id, name, public) values ('logos', 'logos', true)
-- on conflict (id) do nothing;
-- create policy "auth users only" on storage.objects
--   for all using (auth.role() = 'authenticated' and bucket_id = 'logos');

-- ============================================================
-- Migraciones (ejecutar solo si ya tenés el schema base)
-- ============================================================

-- 1. Agregar restricción de frecuencia quincenal
-- alter table subscriptions drop constraint if exists subscriptions_frequency_check;
-- alter table subscriptions add constraint subscriptions_frequency_check
--   check (frequency in ('monthly','biweekly'));

-- 2. Unique en payments.mp_payment_id
-- alter table payments add constraint payments_mp_payment_id_unique unique (mp_payment_id);

-- 3. Crear tabla webhook_events si no existe
-- (ya incluida arriba con create table if not exists)

-- 4. Índice en next_payment_date
-- create index if not exists idx_subscriptions_next_payment on subscriptions(next_payment_date);

-- 5. Tabla pickup_points (ya usada en código)
-- create table if not exists pickup_points (
--   id uuid primary key default gen_random_uuid(),
--   name text not null,
--   phone text,
--   hours text,
--   address text not null,
--   active boolean default true,
--   created_at timestamptz default now()
-- );
-- alter table pickup_points enable row level security;
-- create policy "auth users only" on pickup_points for all using (auth.role() = 'authenticated');

-- 6. pickup_point_id en shipments
-- alter table shipments add column if not exists pickup_point_id uuid references pickup_points(id);

-- 7. Preferencia de entrega en subscriptions
-- alter table subscriptions add column if not exists delivery_preference text default 'envio' check (delivery_preference in ('envio','retiro'));
-- alter table subscriptions add column if not exists preferred_pickup_point_id uuid references pickup_points(id);

-- 8. Método de pago (transferencia bancaria)
-- alter table subscriptions add column if not exists payment_method text default 'mercadopago' check (payment_method in ('mercadopago', 'transferencia'));
-- alter table payments add column if not exists payment_method text default 'mercadopago' check (payment_method in ('mercadopago', 'transferencia'));

-- 9. Datos bancarios configurables
-- create table if not exists bank_config (
--   id uuid primary key default gen_random_uuid(),
--   nombre_cuenta text not null,
--   numero_cuenta text not null,
--   cbu text not null,
--   cuit text not null,
--   updated_at timestamptz default now()
-- );
-- alter table bank_config enable row level security;
-- create policy "auth users only" on bank_config for all using (auth.role() = 'authenticated');

-- 10. Cobros y envíos agrupados a principio de mes
-- alter table subscriptions
--   add column if not exists start_mode text
--   default 'express'
--   check (start_mode in ('express','batch'));
--
-- alter table subscriptions drop constraint if exists subscriptions_frequency_check;
-- alter table subscriptions add constraint subscriptions_frequency_check
--   check (frequency in ('monthly'));
