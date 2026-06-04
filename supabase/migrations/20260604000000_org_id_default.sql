-- Asigna org_id automáticamente en inserts desde el cliente.
-- Sin esto, los inserts directos (browser) entran con org_id NULL y la
-- policy RLS "org members only" (org_id = get_user_org_id()) los rechaza.
alter table clients alter column org_id set default get_user_org_id();
alter table subscriptions alter column org_id set default get_user_org_id();
