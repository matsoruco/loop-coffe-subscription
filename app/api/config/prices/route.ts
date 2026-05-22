import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { PRECIOS } from '@/lib/helpers'
import { parseBody } from '@/lib/api'
import { pricesUpdateSchema } from '@/lib/validations'
import { updatePreapprovalAmount } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'

export async function GET() {
  const supabase = createAdminClient()
  if (!supabase) {
    return NextResponse.json({
      prices: Object.entries(PRECIOS).map(([weight, price]) => ({ weight, price })),
    })
  }
  const { data, error } = await supabase
    .from('plan_prices')
    .select('weight, price')

  if (error || !data || data.length === 0) {
    // Return hardcoded fallback
    return NextResponse.json({
      prices: Object.entries(PRECIOS).map(([weight, price]) => ({ weight, price })),
    })
  }

  return NextResponse.json({ prices: data })
}

export async function PUT(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await parseBody(request, pricesUpdateSchema)
  if (error) return error

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })

  let mpFailures = 0

  for (const { weight, price } of data.prices) {
    await supabase
      .from('plan_prices')
      .upsert({ weight, price, updated_at: new Date().toISOString() }, { onConflict: 'weight' })

    // Suscripciones pendientes: limpiar mp_link y mp_preapproval_id para forzar regeneración con nuevo precio
    await supabase
      .from('subscriptions')
      .update({ price, mp_link: null, mp_preapproval_id: null })
      .eq('weight', weight)
      .eq('status', 'pending')

    // Suscripciones activas: actualizar precio en DB y en el preapproval de MP
    const { data: activeSubs } = await supabase
      .from('subscriptions')
      .select('id, mp_preapproval_id')
      .eq('weight', weight)
      .eq('status', 'active')
      .not('mp_preapproval_id', 'is', null)

    await supabase
      .from('subscriptions')
      .update({ price })
      .eq('weight', weight)
      .eq('status', 'active')

    for (const sub of activeSubs ?? []) {
      try {
        await updatePreapprovalAmount(sub.mp_preapproval_id!, price)
      } catch (err) {
        mpFailures++
        logger.error('[config/prices] falló actualizar preapproval en MP', { subscriptionId: sub.id, error: String(err) })
      }
    }

    // Resto de estados no cancelados (paused, failed): solo actualizar precio en DB
    await supabase
      .from('subscriptions')
      .update({ price })
      .eq('weight', weight)
      .in('status', ['paused', 'failed'])
  }

  return NextResponse.json({ ok: true, mpFailures })
}
