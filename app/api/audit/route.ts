import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ entries: [] })

  const { data } = await admin
    .from('audit_log')
    .select('*')
    .eq('org_id', membership.org.id)
    .order('created_at', { ascending: false })
    .limit(200)

  return NextResponse.json({ entries: data ?? [] })
}
