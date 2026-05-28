import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgForUser } from '@/lib/org'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { updatePreapprovalPlan } from '@/lib/mercadopago'

const planUpdateSchema = z.object({
  label: z.string().min(1).max(100).optional(),
  price: z.number().int().positive().optional(),
  sort_order: z.number().int().optional(),
  is_active: z.boolean().optional(),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { data, error } = await parseBody(request, planUpdateSchema)
  if (error) return error

  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const { data: plan, error: dbError } = await admin
    .from('plans')
    .update(data)
    .eq('id', id)
    .eq('org_id', org.id)
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 400 })

  if (org.mp_access_token && plan.mp_plan_id && (data.label !== undefined || data.price !== undefined)) {
    try {
      await updatePreapprovalPlan(
        plan.mp_plan_id,
        { reason: data.label, amount: data.price },
        org.mp_access_token
      )
    } catch (err) {
      console.error('[plans/PUT] MP sync error:', String(err))
    }
  }

  return NextResponse.json({ plan })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  await admin.from('plans').update({ is_active: false }).eq('id', id).eq('org_id', org.id)
  return NextResponse.json({ ok: true })
}
