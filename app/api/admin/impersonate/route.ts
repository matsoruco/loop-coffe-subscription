import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { requireSuperAdmin } from '@/lib/admin-session'
import { logAudit } from '@/lib/audit'

const schema = z.object({
  userId: z.string().uuid(),
  orgId: z.string().uuid().optional(),
})

export async function POST(request: NextRequest) {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const memberQuery = admin
    .from('org_members')
    .select('org_id, role')
    .eq('user_id', data.userId)
    .limit(1)

  const { data: rows } = data.orgId
    ? await memberQuery.eq('org_id', data.orgId)
    : await memberQuery

  const member = rows?.[0] ?? null

  if (!member) return NextResponse.json({ error: 'Usuario no pertenece a ningún negocio' }, { status: 404 })

  const { data: userData } = await admin.auth.admin.getUserById(data.userId)
  const email = userData?.user?.email
  if (!email) return NextResponse.json({ error: 'No se encontró el email del usuario' }, { status: 404 })

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
  })
  if (linkError) return NextResponse.json({ error: linkError.message }, { status: 500 })

  await logAudit(admin, {
    orgId: member.org_id,
    userId: null,
    userEmail: auth.email,
    action: 'super_admin.impersonation.start',
    entityType: 'user',
    entityId: data.userId,
    metadata: { target_email: email, target_role: member.role },
  })

  return NextResponse.json({ link: linkData?.properties?.action_link ?? null, email })
}
