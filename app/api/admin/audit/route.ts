import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireSuperAdmin } from '@/lib/admin-session'

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ entries: [], orgs: [] })

  const { searchParams } = new URL(request.url)
  const orgId = searchParams.get('org_id')
  const action = searchParams.get('action')
  const from = searchParams.get('from')
  const to = searchParams.get('to')
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '200', 10) || 200, 500)

  let q = admin
    .from('audit_log')
    .select('id, org_id, user_id, user_email, action, entity_type, entity_id, metadata, created_at, organizations(name, slug)')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (orgId) q = q.eq('org_id', orgId)
  if (action) q = q.eq('action', action)
  if (from) q = q.gte('created_at', from)
  if (to) q = q.lte('created_at', to)

  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // También devolvemos lista de orgs para el dropdown del filtro
  const { data: orgs } = await admin
    .from('organizations')
    .select('id, name, slug')
    .order('name')

  return NextResponse.json({ entries: data ?? [], orgs: orgs ?? [] })
}
