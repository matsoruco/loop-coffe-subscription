-- pickup_points
create table if not exists pickup_points (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  hours text,
  address text not null,
  active boolean default true,
  created_at timestamptz default now()
);
alter table pickup_points enable row level security;
create policy "auth users only" on pickup_points for all using (auth.role() = 'authenticated');

-- pickup_point_id en shipments
alter table shipments add column if not exists pickup_point_id uuid references pickup_points(id);

-- preferencia de entrega en subscriptions
alter table subscriptions add column if not exists delivery_preference text default 'envio' check (delivery_preference in ('envio','retiro'));
alter table subscriptions add column if not exists preferred_pickup_point_id uuid references pickup_points(id);
