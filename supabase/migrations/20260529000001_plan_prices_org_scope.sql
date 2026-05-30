-- plan_prices: scope por organización (antes era una única tabla global con weight unique)
alter table plan_prices
  add column if not exists org_id uuid references organizations(id);

update plan_prices
  set org_id = '00000000-0000-0000-0000-000000000001'
  where org_id is null;

alter table plan_prices drop constraint if exists plan_prices_weight_key;

create unique index if not exists plan_prices_org_weight_uniq
  on plan_prices (org_id, weight);

-- Decremento atómico de stock para evitar la race read-then-write en envíos concurrentes
create or replace function decrement_inventory(p_id uuid)
returns void
language sql
as $$
  update inventory_items
    set stock = stock - 1, updated_at = now()
    where id = p_id and stock > 0;
$$;
