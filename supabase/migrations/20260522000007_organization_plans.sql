-- Agregar columna plan a organizations
ALTER TABLE organizations 
  ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'grow'
    CHECK (plan IN ('mini', 'grow', 'pro'));

-- Crear índice para mejorar consultas por plan
CREATE INDEX IF NOT EXISTS idx_orgs_plan ON organizations(plan);
