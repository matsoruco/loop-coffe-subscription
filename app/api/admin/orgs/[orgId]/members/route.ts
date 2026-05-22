import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireSuperAdmin } from '@/lib/admin-session'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await params
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ members: [] })

  const { data } = await admin
    .from('org_members')
    .select('user_id, role, force_password_change, created_at')
    .eq('org_id', orgId)
    .order('created_at')

  if (!data) return NextResponse.json({ members: [] })

  const members = await Promise.all(
    data.map(async (m) => {
      const { data: userData } = await admin.auth.admin.getUserById(m.user_id)
      return {
        userId: m.user_id,
        email: userData?.user?.email ?? '—',
        role: m.role,
        forcePasswordChange: m.force_password_change,
        createdAt: m.created_at,
      }
    })
  )

  return NextResponse.json({ members })
}
