-- Drop hardcoded weight check so plans can have any label
ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_weight_check;

-- Soft delete on clients
ALTER TABLE clients ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES auth.users(id);

-- Org approval status
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'
  CHECK (status IN ('pending', 'active', 'suspended'));

-- Existing orgs are already active
UPDATE organizations SET status = 'active' WHERE status IS NULL OR status = 'active';

-- Org members: force password change on first login
ALTER TABLE org_members ADD COLUMN IF NOT EXISTS force_password_change BOOLEAN DEFAULT FALSE;

-- Audit log
CREATE TABLE IF NOT EXISTS audit_log (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id     UUID        REFERENCES auth.users(id),
  user_email  TEXT,
  action      TEXT        NOT NULL,   -- e.g. 'client.deleted', 'plan.created'
  entity_type TEXT        NOT NULL,   -- 'client', 'plan', 'subscription', etc.
  entity_id   TEXT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS audit_log_org_created ON audit_log(org_id, created_at DESC);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org members see audit log" ON audit_log
  FOR SELECT USING (org_id = get_user_org_id());

-- Helper para obtener el rol del usuario actual en su org
CREATE OR REPLACE FUNCTION get_user_org_role() RETURNS TEXT AS $$
  SELECT role FROM org_members WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;
