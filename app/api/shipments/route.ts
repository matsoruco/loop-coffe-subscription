import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { firstOfNextMonth } from '@/lib/helpers'
import { logger } from '@/lib/logger'
import { parseBody } from '@/lib/api'
import { shipmentCreateSchema } from '@/lib/validations'

const WEIGHT_TO_ITEM: Record<string, string> = {
  '250g': 'Bolsas 250g',
  '500g': 'Bolsas 500g',
  '1kg': 'Bolsas 1kg',
}

export async function POST(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await parseBody(request, shipmentCreateSchema)
  if (error) return error
  const { subscription_id, carrier, tracking_number, pickup_point_id } = data

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('frequency, weight')
    .eq('id', subscription_id)
    .single()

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

  if (sub) {
    await supabase
      .from('subscriptions')
      .update({ next_shipping_date: firstOfNextMonth(new Date()).toISOString() })
      .eq('id', subscription_id)

    // Decrement inventory stock for the corresponding bag size
    const itemName = WEIGHT_TO_ITEM[sub.weight]
    if (itemName) {
      const { data: item } = await supabase
        .from('inventory_items')
        .select('id, stock')
        .eq('name', itemName)
        .maybeSingle()

      if (item && item.stock > 0) {
        await supabase
          .from('inventory_items')
          .update({ stock: item.stock - 1 })
          .eq('id', item.id)
      }
    }

    // Decrement etiquetas
    const { data: etiq } = await supabase
      .from('inventory_items')
      .select('id, stock')
      .eq('name', 'Etiquetas envío')
      .maybeSingle()

    if (etiq && etiq.stock > 0) {
      await supabase
        .from('inventory_items')
        .update({ stock: etiq.stock - 1 })
        .eq('id', etiq.id)
    }
  }

  logger.info('[shipments] envío registrado', { subscription_id, shipmentId: shipment.id })
  return NextResponse.json({ ok: true, shipment })
}
