-- Tablas que faltaban en migrations (existían en producción pero no versionadas)

-- plan_prices
create table if not exists plan_prices (
  id uuid primary key default gen_random_uuid(),
  weight text not null unique check (weight in ('250g','500g','1kg')),
  price integer not null,
  updated_at timestamptz default now()
);
alter table plan_prices enable row level security;
do $$ begin
  create policy "auth users only" on plan_prices for all using (auth.role() = 'authenticated');
exception when duplicate_object then null;
end $$;

-- inventory_items
create table if not exists inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  stock integer not null default 0,
  unit text default 'u',
  updated_at timestamptz default now()
);
alter table inventory_items enable row level security;
do $$ begin
  create policy "auth users only" on inventory_items for all using (auth.role() = 'authenticated');
exception when duplicate_object then null;
end $$;

-- bank_config
create table if not exists bank_config (
  id uuid primary key default gen_random_uuid(),
  nombre_cuenta text not null,
  numero_cuenta text not null,
  cbu text not null,
  cuit text not null,
  updated_at timestamptz default now()
);
alter table bank_config enable row level security;
do $$ begin
  create policy "auth users only" on bank_config for all using (auth.role() = 'authenticated');
exception when duplicate_object then null;
end $$;

-- business_config
create table if not exists business_config (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  tagline text,
  address text,
  phone text,
  contact_email text,
  website text,
  logo_url text,
  updated_at timestamptz default now()
);
alter table business_config enable row level security;
do $$ begin
  create policy "auth users only" on business_config for all using (auth.role() = 'authenticated');
exception when duplicate_object then null;
end $$;

-- Columnas faltantes en subscriptions
alter table subscriptions add column if not exists start_mode text default 'express' check (start_mode in ('express','batch'));
alter table subscriptions add column if not exists payment_method text default 'mercadopago' check (payment_method in ('mercadopago','transferencia'));

-- Columna payment_method en payments
alter table payments add column if not exists payment_method text default 'mercadopago' check (payment_method in ('mercadopago','transferencia'));
