import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { PRECIOS } from '@/lib/helpers'
import { parseBody, withOrgAuth } from '@/lib/api'
import { pricesUpdateSchema } from '@/lib/validations'
import { updatePreapprovalAmount } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'

function fallbackPrices() {
  return NextResponse.json({
    prices: Object.entries(PRECIOS).map(([weight, price]) => ({ weight, price })),
  })
}

export async function GET() {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  if (!supabase) return fallbackPrices()

  const { data, error } = await supabase
    .from('plan_prices')
    .select('weight, price')
    .eq('org_id', membership.org.id)

  if (error || !data || data.length === 0) return fallbackPrices()

  return NextResponse.json({ prices: data })
}

export const PUT = withOrgAuth(async (request: NextRequest, { membership, admin: supabase }) => {
  const { data, error } = await parseBody(request, pricesUpdateSchema)
  if (error) return error

  const orgId = membership.org.id
  let mpFailures = 0

  for (const { weight, price } of data.prices) {
    await supabase
      .from('plan_prices')
      .upsert({ org_id: orgId, weight, price, updated_at: new Date().toISOString() }, { onConflict: 'org_id,weight' })

    // Suscripciones pendientes: limpiar mp_link y mp_preapproval_id para forzar regeneración con nuevo precio
    await supabase
      .from('subscriptions')
      .update({ price, mp_link: null, mp_preapproval_id: null })
      .eq('org_id', orgId)
      .eq('weight', weight)
      .eq('status', 'pending')

    // Suscripciones activas: actualizar precio en DB y en el preapproval de MP
    const { data: activeSubs } = await supabase
      .from('subscriptions')
      .select('id, mp_preapproval_id')
      .eq('org_id', orgId)
      .eq('weight', weight)
      .eq('status', 'active')
      .not('mp_preapproval_id', 'is', null)

    await supabase
      .from('subscriptions')
      .update({ price })
      .eq('org_id', orgId)
      .eq('weight', weight)
      .eq('status', 'active')

    for (const sub of activeSubs ?? []) {
      try {
        await updatePreapprovalAmount(sub.mp_preapproval_id!, price, membership.org.mp_access_token ?? undefined)
      } catch (err) {
        mpFailures++
        logger.error('[config/prices] falló actualizar preapproval en MP', { subscriptionId: sub.id, error: String(err) })
      }
    }

    // Resto de estados no cancelados (paused, failed): solo actualizar precio en DB
    await supabase
      .from('subscriptions')
      .update({ price })
      .eq('org_id', orgId)
      .eq('weight', weight)
      .in('status', ['paused', 'failed'])
  }

  return NextResponse.json({ ok: true, mpFailures })
})
