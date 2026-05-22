import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { parseBody } from '@/lib/api'
import { clientUpdateSchema } from '@/lib/validations'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { data: update, error } = await parseBody(request, clientUpdateSchema)
  if (error) return error

  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ client: { id, ...update } })
  const { data: client, error: dbError } = await supabase
    .from('clients')
    .update(update)
    .eq('id', id)
    .eq('org_id', membership.org.id)
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 })
  return NextResponse.json({ client })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ ok: true })

  const { data: client } = await admin.from('clients').select('name, email').eq('id', id).single()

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
}
