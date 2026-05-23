import { createAdminClient } from '@/lib/supabase/admin'

export type PublicOrgData = {
  orgId: string
  businessName: string
  logoUrl: string | null
  plans: { id: string; label: string; price: number; sort_order: number }[]
}

export async function getPublicOrg(slug: string, subpath?: string): Promise<PublicOrgData | null> {
  const admin = createAdminClient()
  if (!admin) return null

  const { data: org } = await admin
    .from('organizations')
    .select('id, mp_access_token, business_config(public_subscription_enabled, public_subscription_path, business_name, logo_url)')
    .eq('slug', slug)
    .maybeSingle()

  if (!org) return null

  const config = Array.isArray(org.business_config) ? org.business_config[0] : org.business_config

  if (!config?.public_subscription_enabled || !org.mp_access_token) return null

  // Validar que el path coincida con la configuración
  const configuredPath: string | null = config.public_subscription_path ?? null
  if (subpath === undefined) {
    // Ruta raíz: solo permitida si no hay sub-path configurado
    if (configuredPath !== null) return null
  } else {
    // Sub-ruta: debe coincidir con el path configurado
    if (configuredPath !== subpath) return null
  }

  const { data: plans } = await admin
    .from('plans')
    .select('id, label, price, sort_order')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  return {
    orgId: org.id,
    businessName: config.business_name ?? slug,
    logoUrl: config.logo_url ?? null,
    plans: plans ?? [],
  }
}
