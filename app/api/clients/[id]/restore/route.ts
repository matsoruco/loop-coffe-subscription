import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ ok: true })

  const { data: client } = await admin.from('clients').select('name, email').eq('id', id).single()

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
}
