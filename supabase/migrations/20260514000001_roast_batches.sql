-- roast_batches: lotes de café tostado
create table if not exists roast_batches (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  perfil text,
  nivel text,
  stock_kg numeric not null default 0,
  created_at timestamptz default now()
);

alter table roast_batches enable row level security;

create policy "auth users only" on roast_batches
  for all using (auth.role() = 'authenticated');
