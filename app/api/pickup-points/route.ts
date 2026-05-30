import { NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { pickupPointSchema } from '@/lib/validations'

export const GET = withOrgAuth(async (_request, { membership, admin }) => {
  const { data } = await admin
    .from('pickup_points')
    .select('*')
    .eq('org_id', membership.org.id)
    .eq('active', true)
    .order('name')
  return NextResponse.json({ points: data ?? [] })
})

export const POST = withOrgAuth(async (request, { membership, admin }) => {
  const { data: body, error: validationError } = await parseBody(request, pickupPointSchema)
  if (validationError) return validationError

  const { data, error } = await admin
    .from('pickup_points')
    .insert({ org_id: membership.org.id, name: body.name.trim(), phone: body.phone?.trim() || null, hours: body.hours?.trim() || null, address: body.address.trim(), active: true })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ point: data })
})
