import { NextResponse } from 'next/server'
import { withOrgAuth } from '@/lib/api'

export const GET = withOrgAuth(async (_request, { membership, admin }) => {
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data } = await admin
    .from('audit_log')
    .select('*')
    .eq('org_id', membership.org.id)
    .order('created_at', { ascending: false })
    .limit(200)

  return NextResponse.json({ entries: data ?? [] })
})
