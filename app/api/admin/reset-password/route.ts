import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { requireSuperAdmin } from '@/lib/admin-session'
import { logAudit } from '@/lib/audit'

const schema = z.object({
  userId: z.string().uuid(),
  orgId: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const { data: member } = await admin
    .from('org_members')
    .select('user_id')
    .eq('org_id', data.orgId)
    .eq('user_id', data.userId)
    .single()

  if (!member) return NextResponse.json({ error: 'Usuario no encontrado en ese negocio' }, { status: 404 })

  const { data: userData } = await admin.auth.admin.getUserById(data.userId)
  const email = userData?.user?.email
  if (!email) return NextResponse.json({ error: 'No se encontró el email del usuario' }, { status: 404 })

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'recovery',
    email,
  })

  if (linkError) return NextResponse.json({ error: linkError.message }, { status: 500 })

  await admin.from('org_members').update({ force_password_change: true }).eq('user_id', data.userId)

  await logAudit(admin, {
    orgId: data.orgId,
    userId: null,
    userEmail: auth.email,
    action: 'super_admin.password_reset',
    entityType: 'user',
    entityId: data.userId,
    metadata: { target_email: email },
  })

  return NextResponse.json({ link: linkData?.properties?.action_link ?? null })
}
