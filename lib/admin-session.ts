import { NextResponse } from 'next/server'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export type PlatformAdminRole = 'super_admin' | 'support'

export interface PlatformAdmin {
  userId: string
  email: string
  role: PlatformAdminRole
}

export async function getPlatformAdmin(): Promise<PlatformAdmin | null> {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const admin = createAdminClient()
  if (!admin) return null

  const { data } = await admin
    .from('platform_admins')
    .select('user_id, role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!data) return null

  return {
    userId: user.id,
    email: user.email ?? '',
    role: data.role as PlatformAdminRole,
  }
}

export async function isPlatformAdmin(userId: string): Promise<boolean> {
  const admin = createAdminClient()
  if (!admin) return false
  const { data } = await admin
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  return !!data
}

export async function requireSuperAdmin(): Promise<
  | { ok: true; userId: string; email: string; role: PlatformAdminRole }
  | { ok: false; response: NextResponse }
> {
  const pa = await getPlatformAdmin()
  if (!pa) {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  return { ok: true, userId: pa.userId, email: pa.email, role: pa.role }
}
