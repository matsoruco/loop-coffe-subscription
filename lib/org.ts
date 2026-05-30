import { SupabaseClient } from '@supabase/supabase-js'

export type OrgRole = 'admin' | 'usuario'

export interface Organization {
  id: string
  name: string
  slug: string
  status: 'pending' | 'active' | 'suspended'
  mp_access_token: string | null
  mp_webhook_secret: string | null
  plan: 'mini' | 'grow' | 'pro'
}

export interface OrgMembership {
  org: Organization
  role: OrgRole
  userId: string
  userEmail: string | null
  forcePasswordChange: boolean
}

export async function getOrgForUser(supabase: SupabaseClient): Promise<Organization | null> {
  const membership = await getOrgMembership(supabase)
  return membership?.org ?? null
}

export async function getOrgMembership(supabase: SupabaseClient): Promise<OrgMembership | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('org_members')
    .select('role, force_password_change, organizations(*)')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!data) return null
  return {
    org: data.organizations as unknown as Organization,
    role: (data.role ?? 'admin') as OrgRole,
    userId: user.id,
    userEmail: user.email ?? null,
    forcePasswordChange: data.force_password_change ?? false,
  }
}

export interface PublicOrg {
  id: string
  mp_access_token: string
  businessName: string | null
  publicSubscriptionPath: string | null
}

/**
 * Resuelve una org para el flujo público de suscripción por slug y valida que
 * la página pública esté habilitada y MP configurado. Devuelve null si no
 * existe o no está habilitada (cada route decide el mensaje/estado a devolver).
 */
export async function getPublicOrgBySlug(admin: SupabaseClient, slug: string): Promise<PublicOrg | null> {
  const { data: org } = await admin
    .from('organizations')
    .select('id, mp_access_token, business_config(public_subscription_enabled, public_subscription_path, business_name)')
    .eq('slug', slug)
    .maybeSingle()

  if (!org) return null

  const config = Array.isArray(org.business_config) ? org.business_config[0] : org.business_config
  if (!config?.public_subscription_enabled || !org.mp_access_token) return null

  return {
    id: org.id,
    mp_access_token: org.mp_access_token,
    businessName: config.business_name ?? null,
    publicSubscriptionPath: config.public_subscription_path ?? null,
  }
}

export async function getOrgBySlug(supabaseAdmin: SupabaseClient, slug: string): Promise<Organization | null> {
  const { data } = await supabaseAdmin
    .from('organizations')
    .select('*')
    .eq('slug', slug)
    .single()
  return data ?? null
}
