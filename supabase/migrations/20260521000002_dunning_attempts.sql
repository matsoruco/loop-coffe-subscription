-- dunning_attempts: registro de intentos de reenvío de link al cliente
create table if not exists dunning_attempts (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references subscriptions(id) on delete cascade,
  attempt_number integer not null default 1,
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'email')),
  sent_at timestamptz default now(),
  result text -- 'sent' | 'failed' | 'pending'
);

alter table dunning_attempts enable row level security;
do $$ begin
  create policy "auth users only" on dunning_attempts for all using (auth.role() = 'authenticated');
exception when duplicate_object then null;
end $$;

create index if not exists idx_dunning_subscription_id on dunning_attempts(subscription_id);
