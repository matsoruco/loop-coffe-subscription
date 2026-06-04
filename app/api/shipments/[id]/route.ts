import { NextResponse } from 'next/server'
import { withOrgAuth } from '@/lib/api'
import { logAudit } from '@/lib/audit'
import { logger } from '@/lib/logger'

const WEIGHT_TO_ITEM: Record<string, string> = {
  '250g': 'Bolsas 250g',
  '500g': 'Bolsas 500g',
  '1kg': 'Bolsas 1kg',
}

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

export const DELETE = withOrgAuth<{ id: string }>(async (_request, { membership, admin, params }) => {
  const { id } = params
  const orgId = membership.org.id

  const { data: existing } = await admin
    .from('shipments')
    .select('id, status, subscription_id, subscriptions(org_id, weight)')
    .eq('id', id)
    .single()

  const sub = Array.isArray(existing?.subscriptions) ? existing?.subscriptions[0] : existing?.subscriptions
  if (!existing || sub?.org_id !== orgId) {
    return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
  }

  if (existing.status === 'delivered') {
    return NextResponse.json({ error: 'No se puede cancelar un envío entregado.' }, { status: 409 })
  }

  const { error } = await admin.from('shipments').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Reponer el stock que se descontó al crear el envío (bolsa + etiquetas)
  const itemNames = [WEIGHT_TO_ITEM[sub?.weight as string], 'Etiquetas envío'].filter(Boolean) as string[]
  for (const name of itemNames) {
    const { data: item } = await admin
      .from('inventory_items')
      .select('id')
      .eq('org_id', orgId)
      .eq('name', name)
      .maybeSingle()

    if (item) await admin.rpc('increment_inventory', { p_id: item.id })
  }

  // Devolver la suscripción a Pendiente de envío para poder recargarlo
  await admin
    .from('subscriptions')
    .update({ next_shipping_date: new Date().toISOString() })
    .eq('id', existing.subscription_id)
    .eq('org_id', orgId)

  await logAudit(admin, {
    orgId,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'shipment.cancelled',
    entityType: 'shipment',
    entityId: id,
    metadata: { subscription_id: existing.subscription_id },
  })

  logger.info('[shipments] envío cancelado', { shipmentId: id, subscription_id: existing.subscription_id })
  return NextResponse.json({ ok: true })
})
