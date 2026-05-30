import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getPublicOrgBySlug } from '@/lib/org'
import { checkPublicLimit } from '@/lib/ratelimit'

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const rl = await checkPublicLimit(request, 'pub-plans', 30, '1 m')
  if (rl.limited) return rl.response

  const { slug } = await params

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const org = await getPublicOrgBySlug(admin, slug)
  if (!org) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: plans } = await admin
    .from('plans')
    .select('id, label, price, sort_order')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  return NextResponse.json(
    { plans: plans ?? [] },
    { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
  )
}
