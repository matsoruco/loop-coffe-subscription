alter table plans
  add column if not exists mp_plan_id text,
  add column if not exists mp_init_point text;
