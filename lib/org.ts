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
    .single()

  if (!data) return null
  return {
    org: data.organizations as unknown as Organization,
    role: (data.role ?? 'admin') as OrgRole,
    userId: user.id,
    userEmail: user.email ?? null,
    forcePasswordChange: data.force_password_change ?? false,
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
