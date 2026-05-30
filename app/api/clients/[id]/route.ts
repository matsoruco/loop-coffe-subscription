import { NextRequest, NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { clientUpdateSchema } from '@/lib/validations'
import { logAudit } from '@/lib/audit'

export const PUT = withOrgAuth<{ id: string }>(async (request, { membership, admin, params }) => {
  const { id } = params
  const { data: update, error } = await parseBody(request, clientUpdateSchema)
  if (error) return error

  const { data: client, error: dbError } = await admin
    .from('clients')
    .update(update)
    .eq('id', id)
    .eq('org_id', membership.org.id)
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 })
  return NextResponse.json({ client })
})

export const DELETE = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  const { id } = params

  const { data: client } = await admin
    .from('clients')
    .select('name, email')
    .eq('id', id)
    .eq('org_id', membership.org.id)
    .single()

  const { error } = await admin
    .from('clients')
    .update({ deleted_at: new Date().toISOString(), deleted_by: membership.userId })
    .eq('id', id)
    .eq('org_id', membership.org.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await logAudit(admin, {
    orgId: membership.org.id,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'client.deleted',
    entityType: 'client',
    entityId: id,
    metadata: { name: client?.name, email: client?.email },
  })

  return NextResponse.json({ ok: true })
})
