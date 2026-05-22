import { NextResponse } from 'next/server'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No session' }, { status: 401 })
  }

  const admin = createAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'DB not configured' }, { status: 503 })
  }

  // 1) ¿Es platform admin?
  const { data: pa } = await admin
    .from('platform_admins')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (pa) {
    return NextResponse.json({
      userId: user.id,
      email: user.email,
      role: 'platform_admin',
      platformRole: pa.role,
      destination: '/admin',
    })
  }

  // 2) ¿Es miembro de alguna org?
  const { data: member } = await admin
    .from('org_members')
    .select('org_id, role, force_password_change, organizations(status)')
    .eq('user_id', user.id)
    .maybeSingle()

  if (member) {
    const org = (member.organizations as unknown as { status: string } | null)
    let destination = '/dashboard'
    if (member.force_password_change) destination = '/change-password'
    else if (org?.status === 'pending') destination = '/pending'

    return NextResponse.json({
      userId: user.id,
      email: user.email,
      role: 'org_member',
      orgRole: member.role,
      orgId: member.org_id,
      orgStatus: org?.status ?? null,
      destination,
    })
  }

  return NextResponse.json({ error: 'Usuario sin acceso' }, { status: 403 })
}
