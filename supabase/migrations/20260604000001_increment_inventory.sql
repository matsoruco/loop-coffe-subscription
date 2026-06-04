-- Repone stock al cancelar un envío (deshace el decrement_inventory del alta).
create or replace function increment_inventory(p_id uuid)
returns void
language sql
as $$
  update inventory_items
    set stock = stock + 1, updated_at = now()
    where id = p_id;
$$;
