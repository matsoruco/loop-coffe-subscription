import { SupabaseClient } from '@supabase/supabase-js'

export interface Organization {
  id: string
  name: string
  slug: string
  mp_access_token: string | null
  mp_webhook_secret: string | null
}

export async function getOrgForUser(supabase: SupabaseClient): Promise<Organization | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('org_members')
    .select('organizations(*)')
    .eq('user_id', user.id)
    .single()

  return (data?.organizations as unknown as Organization) ?? null
}

export async function getOrgBySlug(supabaseAdmin: SupabaseClient, slug: string): Promise<Organization | null> {
  const { data } = await supabaseAdmin
    .from('organizations')
    .select('*')
    .eq('slug', slug)
    .single()
  return data ?? null
}
