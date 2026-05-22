-- Billing manual de orgs (cobro del SaaS)
ALTER TABLE organizations
  ADD COLUMN IF NOT EXISTS billing_status TEXT NOT NULL DEFAULT 'up_to_date'
    CHECK (billing_status IN ('up_to_date','overdue','free')),
  ADD COLUMN IF NOT EXISTS paid_until DATE,
  ADD COLUMN IF NOT EXISTS billing_notes TEXT;

CREATE INDEX IF NOT EXISTS idx_orgs_paid_until ON organizations(paid_until);

-- audit_log: el super admin no es un usuario de Supabase Auth, así que algunas
-- acciones globales no tienen org_id ni user_id. user_id ya es nullable.
ALTER TABLE audit_log ALTER COLUMN org_id DROP NOT NULL;
