import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { updatePreapproval } from '@/lib/mercadopago'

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
  const { subscription_id, action } = await request.json() as { subscription_id: string; action: Action }

  if (!subscription_id || !action || !MP_STATUS[action]) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('mp_preapproval_id')
    .eq('id', subscription_id)
    .single()

  if (!sub) return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })

  if (sub.mp_preapproval_id) {
    try {
      await updatePreapproval(sub.mp_preapproval_id, MP_STATUS[action])
    } catch {
      // Log but don't fail — keep DB in sync regardless
    }
  }

  await supabase
    .from('subscriptions')
    .update({ status: DB_STATUS[action] })
    .eq('id', subscription_id)

  return NextResponse.json({ ok: true, status: DB_STATUS[action] })
}
