-- Platform admins: super admins de la plataforma, fuera del modelo multi-tenant.
-- Reemplaza el esquema viejo de SUPER_ADMIN_EMAIL/PASSWORD en variables de entorno.

CREATE TABLE IF NOT EXISTS platform_admins (
  user_id     UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT        NOT NULL DEFAULT 'super_admin'
                          CHECK (role IN ('super_admin', 'support')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by  UUID        REFERENCES auth.users(id),
  notes       TEXT
);

CREATE INDEX IF NOT EXISTS idx_platform_admins_role ON platform_admins(role);

-- Sólo accesible vía service role (la app chequea con createAdminClient).
ALTER TABLE platform_admins ENABLE ROW LEVEL SECURITY;

-- Seed: dar de alta al super admin actual (matias.soruco@loop.com) si existe
-- como usuario en auth.users. Si todavía no existe, hay que crearlo via Supabase
-- Auth y volver a correr este INSERT manualmente.
INSERT INTO platform_admins (user_id, role, notes)
SELECT id, 'super_admin', 'Bootstrap inicial'
FROM auth.users
WHERE lower(email) = 'matias.soruco@loop.com'
ON CONFLICT (user_id) DO NOTHING;
