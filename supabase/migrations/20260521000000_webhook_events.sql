-- webhook_events: registro de eventos MP con idempotencia
create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  mp_event_id text not null,
  type text not null,
  payload jsonb,
  processed_at timestamptz,
  error text,
  attempts integer not null default 0,
  created_at timestamptz default now()
);

alter table webhook_events enable row level security;
do $$ begin
  create policy "service role only" on webhook_events
    for all using (auth.role() = 'service_role');
exception when duplicate_object then null;
end $$;

create index if not exists idx_webhook_events_mp_event_id on webhook_events(mp_event_id, type);

-- Si la tabla ya existía sin las columnas nuevas, agregarlas
alter table webhook_events add column if not exists processed_at timestamptz;
alter table webhook_events add column if not exists error text;
alter table webhook_events add column if not exists attempts integer not null default 0;
