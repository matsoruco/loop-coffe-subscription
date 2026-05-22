import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgForUser } from '@/lib/org'
import { z } from 'zod'
import { parseBody } from '@/lib/api'

const planSchema = z.object({
  label: z.string().min(1).max(100),
  price: z.number().int().positive(),
  sort_order: z.number().int().default(0),
})

export async function GET() {
  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ plans: [] })

  const { data } = await admin
    .from('plans')
    .select('*')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .order('sort_order')

  return NextResponse.json({ plans: data ?? [] })
}

export async function POST(request: NextRequest) {
  const { data, error } = await parseBody(request, planSchema)
  if (error) return error

  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const { data: plan, error: dbError } = await admin
    .from('plans')
    .insert({ ...data, org_id: org.id })
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 400 })
  return NextResponse.json({ plan }, { status: 201 })
}
