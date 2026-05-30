import { NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { pickupPointUpdateSchema } from '@/lib/validations'

export const PUT = withOrgAuth<{ id: string }>(async (request, { membership, admin, params }) => {
  const { id } = params
  const { data: body, error: validationError } = await parseBody(request, pickupPointUpdateSchema)
  if (validationError) return validationError
  const { name, phone, hours, address, active } = body

  const { data, error } = await admin
    .from('pickup_points')
    .update({ name, phone: phone || null, hours: hours || null, address, active })
    .eq('id', id)
    .eq('org_id', membership.org.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ point: data })
})

export const DELETE = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  const { id } = params
  await admin.from('pickup_points').update({ active: false }).eq('id', id).eq('org_id', membership.org.id)
  return NextResponse.json({ ok: true })
})
