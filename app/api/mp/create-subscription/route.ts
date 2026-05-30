import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { createPreapproval } from '@/lib/mercadopago'
import { firstOfNextMonth } from '@/lib/helpers'
import { logger } from '@/lib/logger'
import { parseBody } from '@/lib/api'
import { createSubscriptionSchema } from '@/lib/validations'
import { checkApiLimit } from '@/lib/ratelimit'

export async function POST(request: NextRequest) {
  const rl = await checkApiLimit(request)
  if (rl.limited) return rl.response

  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const forceRenew = request.nextUrl.searchParams.get('force_renew') === 'true'
  const { data, error } = await parseBody(request, createSubscriptionSchema)
  if (error) return error
  const { client_id, subscription_id } = data

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Fetch subscription + client
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .eq('id', subscription_id)
    .eq('org_id', membership.org.id)
    .single()

  if (!sub) {
    return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
  }

  const client = sub.clients

  // Devolver link cacheado salvo que se pida explícitamente uno nuevo
  if (sub.mp_link && !forceRenew) {
    logger.info('[mp/create-subscription] devolviendo link cacheado', { subscription_id })
    return NextResponse.json({ mp_link: sub.mp_link })
  }

  try {
    const grindLabel: Record<string, string> = {
      grano: 'En grano', espresso: 'Espresso', filtro: 'Filtro',
      aeropress: 'Aeropress', prensa: 'Prensa francesa',
    }

    const now = new Date()
    const startDate = sub.start_mode === 'batch' ? firstOfNextMonth(now) : undefined

    const mpData = await createPreapproval({
      reason: `Suscripción - ${sub.weight} ${grindLabel[sub.grind_type] ?? sub.grind_type}`,
      amount: sub.price,
      payerEmail: client.email,
      startDate,
      accessToken: membership.org.mp_access_token ?? undefined,
    })
    const mp_link = mpData.init_point
    const mp_preapproval_id = mpData.id

    await supabase
      .from('subscriptions')
      .update({ mp_link, mp_preapproval_id })
      .eq('id', subscription_id)
      .eq('org_id', membership.org.id)

    logger.info('[mp/create-subscription] preapproval creado', { subscription_id, mp_preapproval_id, forceRenew })
    return NextResponse.json({ mp_link })
  } catch (err) {
    logger.error('[mp/create-subscription] falló crear preapproval', { subscription_id, error: String(err) })
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
