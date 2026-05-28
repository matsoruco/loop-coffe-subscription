import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgForUser } from '@/lib/org'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { createPreapprovalPlan } from '@/lib/mercadopago'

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

  if (org.mp_access_token) {
    try {
      const backUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://looproasters.com'
      const mpPlan = await createPreapprovalPlan({
        reason: data.label,
        amount: data.price,
        accessToken: org.mp_access_token,
        backUrl,
      })
      await admin.from('plans')
        .update({ mp_plan_id: mpPlan.id, mp_init_point: mpPlan.init_point })
        .eq('id', plan.id)
      plan.mp_plan_id = mpPlan.id
      plan.mp_init_point = mpPlan.init_point
    } catch (err) {
      console.error('[plans/POST] MP sync error:', String(err))
    }
  }

  return NextResponse.json({ plan }, { status: 201 })
}
