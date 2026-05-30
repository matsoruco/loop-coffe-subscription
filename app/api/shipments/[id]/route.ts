import { NextResponse } from 'next/server'
import { withOrgAuth } from '@/lib/api'

export const PATCH = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  const { id } = params

  // Verificar ownership: el envío debe pertenecer a una suscripción de la org
  const { data: existing } = await admin
    .from('shipments')
    .select('id, subscriptions(org_id)')
    .eq('id', id)
    .single()

  const sub = Array.isArray(existing?.subscriptions) ? existing?.subscriptions[0] : existing?.subscriptions
  if (!existing || sub?.org_id !== membership.org.id) {
    return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
  }

  const { data, error } = await admin
    .from('shipments')
    .update({ status: 'delivered', delivered_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, pickup_points(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ shipment: data })
})
