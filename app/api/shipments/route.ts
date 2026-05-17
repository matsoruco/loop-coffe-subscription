import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { nextCycleDate } from '@/lib/helpers'

const WEIGHT_TO_ITEM: Record<string, string> = {
  '250g': 'Bolsas 250g',
  '500g': 'Bolsas 500g',
  '1kg': 'Bolsas 1kg',
}

export async function POST(request: NextRequest) {
  const { subscription_id, carrier, tracking_number, pickup_point_id } = await request.json()

  if (!subscription_id || (!tracking_number && !pickup_point_id)) {
    return NextResponse.json({ error: 'subscription_id and either tracking_number or pickup_point_id required' }, { status: 400 })
  }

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
    return NextResponse.json({ error: shipmentError.message }, { status: 500 })
  }

  // Update next shipping date based on frequency
  if (sub) {
    await supabase
      .from('subscriptions')
      .update({ next_shipping_date: nextCycleDate(new Date(), sub.frequency ?? 'monthly').toISOString() })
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

  return NextResponse.json({ ok: true, shipment })
}
