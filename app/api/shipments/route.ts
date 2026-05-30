import { NextRequest, NextResponse } from 'next/server'
import { firstOfNextMonth } from '@/lib/helpers'
import { logger } from '@/lib/logger'
import { parseBody, withOrgAuth } from '@/lib/api'
import { shipmentCreateSchema } from '@/lib/validations'

const WEIGHT_TO_ITEM: Record<string, string> = {
  '250g': 'Bolsas 250g',
  '500g': 'Bolsas 500g',
  '1kg': 'Bolsas 1kg',
}

export const POST = withOrgAuth(async (request: NextRequest, { membership, admin: supabase }) => {
  const { data, error } = await parseBody(request, shipmentCreateSchema)
  if (error) return error
  const { subscription_id, carrier, tracking_number, pickup_point_id } = data

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('frequency, weight')
    .eq('id', subscription_id)
    .eq('org_id', membership.org.id)
    .single()

  if (!sub) return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })

  // Insert shipment
  const { data: shipment, error: shipmentError } = await supabase.from('shipments').insert({
    subscription_id,
    status: 'shipped',
    carrier: carrier ?? 'Correo',
    tracking_number: tracking_number ?? null,
    pickup_point_id: pickup_point_id ?? null,
    shipped_at: new Date().toISOString(),
  }).select('*, pickup_points(*)').single()

  if (shipmentError) {
    logger.error('[shipments] error al insertar envío', { subscription_id, error: shipmentError.message })
    return NextResponse.json({ error: shipmentError.message }, { status: 500 })
  }

  const orgId = membership.org.id

  await supabase
    .from('subscriptions')
    .update({ next_shipping_date: firstOfNextMonth(new Date()).toISOString() })
    .eq('id', subscription_id)
    .eq('org_id', orgId)

  // Decrementar stock (atómico vía RPC) de la bolsa correspondiente + etiquetas, scoped por org
  const itemNames = [WEIGHT_TO_ITEM[sub.weight], 'Etiquetas envío'].filter(Boolean) as string[]
  for (const name of itemNames) {
    const { data: item } = await supabase
      .from('inventory_items')
      .select('id')
      .eq('org_id', orgId)
      .eq('name', name)
      .maybeSingle()

    if (item) await supabase.rpc('decrement_inventory', { p_id: item.id })
  }

  logger.info('[shipments] envío registrado', { subscription_id, shipmentId: shipment.id })
  return NextResponse.json({ ok: true, shipment })
})
