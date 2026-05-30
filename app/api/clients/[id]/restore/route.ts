import { NextResponse } from 'next/server'
import { withOrgAuth } from '@/lib/api'
import { logAudit } from '@/lib/audit'

export const POST = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = params

  const { data: client } = await admin
    .from('clients')
    .select('name, email')
    .eq('id', id)
    .eq('org_id', membership.org.id)
    .single()

  const { error } = await admin
    .from('clients')
    .update({ deleted_at: null, deleted_by: null })
    .eq('id', id)
    .eq('org_id', membership.org.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await logAudit(admin, {
    orgId: membership.org.id,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'client.restored',
    entityType: 'client',
    entityId: id,
    metadata: { name: client?.name, email: client?.email },
  })

  return NextResponse.json({ ok: true })
})
