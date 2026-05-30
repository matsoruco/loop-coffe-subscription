import { NextResponse } from 'next/server'
import { z } from 'zod'
import { parseBody, withOrgAuth } from '@/lib/api'
import { updatePreapprovalPlan } from '@/lib/mercadopago'

const planUpdateSchema = z.object({
  label: z.string().min(1).max(100).optional(),
  price: z.number().int().positive().optional(),
  sort_order: z.number().int().optional(),
  is_active: z.boolean().optional(),
})

export const PUT = withOrgAuth<{ id: string }>(async (request, { membership, admin, params }) => {
  const { id } = params
  const { data, error } = await parseBody(request, planUpdateSchema)
  if (error) return error

  const org = membership.org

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
})

export const DELETE = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  const { id } = params
  await admin.from('plans').update({ is_active: false }).eq('id', id).eq('org_id', membership.org.id)
  return NextResponse.json({ ok: true })
})
