import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { updatePreapproval } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'
import { parseBody } from '@/lib/api'
import { updateSubscriptionSchema } from '@/lib/validations'
import { checkApiLimit } from '@/lib/ratelimit'

type Action = 'pause' | 'resume' | 'cancel'

const MP_STATUS: Record<Action, 'paused' | 'authorized' | 'cancelled'> = {
  pause: 'paused',
  resume: 'authorized',
  cancel: 'cancelled',
}

const DB_STATUS: Record<Action, string> = {
  pause: 'paused',
  resume: 'active',
  cancel: 'cancelled',
}

export async function PUT(request: NextRequest) {
  const rl = await checkApiLimit(request)
  if (rl.limited) return rl.response

  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await parseBody(request, updateSubscriptionSchema)
  if (error) return error
  const { subscription_id, action } = data

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('mp_preapproval_id')
    .eq('id', subscription_id)
    .eq('org_id', membership.org.id)
    .single()

  if (!sub) return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })

  if (sub.mp_preapproval_id) {
    try {
      await updatePreapproval(sub.mp_preapproval_id, MP_STATUS[action], membership.org.mp_access_token ?? undefined)
    } catch (err) {
      logger.error('[mp/update-subscription] MP API falló', { subscription_id, action, error: String(err) })
      return NextResponse.json({ error: 'MercadoPago update failed' }, { status: 502 })
    }
  }

  await supabase
    .from('subscriptions')
    .update({ status: DB_STATUS[action] })
    .eq('id', subscription_id)
    .eq('org_id', membership.org.id)

  logger.info('[mp/update-subscription] ok', { subscription_id, action, newStatus: DB_STATUS[action] })
  return NextResponse.json({ ok: true, status: DB_STATUS[action] })
}
