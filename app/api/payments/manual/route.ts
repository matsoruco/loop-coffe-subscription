import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { firstOfNextMonth } from '@/lib/helpers'
import { parseBody } from '@/lib/api'
import { manualPaymentSchema } from '@/lib/validations'

export async function POST(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await parseBody(request, manualPaymentSchema)
  if (error) return error
  const { subscription_id, amount } = data

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('id', subscription_id)
    .single()

  if (!sub) {
    return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
  }

  const now = new Date()
  const next = firstOfNextMonth(now)

  const isFirstPayment = !sub.first_payment_date
  let shippingDate: Date
  if (isFirstPayment && sub.start_mode === 'express') {
    shippingDate = now
  } else {
    shippingDate = next
  }

  // Insert payment record
  const { data: payment, error: paymentError } = await supabase
    .from('payments')
    .insert({
      subscription_id,
      amount,
      status: 'paid',
      payment_method: 'transferencia',
      payment_date: now.toISOString(),
      mp_payment_id: `manual_${Date.now().toString(36)}`,
    })
    .select('*')
    .single()

  if (paymentError) {
    return NextResponse.json({ error: paymentError.message }, { status: 500 })
  }

  // Update subscription to active with next dates
  await supabase
    .from('subscriptions')
    .update({
      status: 'active',
      first_payment_date: sub.first_payment_date ?? now.toISOString(),
      next_payment_date: next.toISOString(),
      next_shipping_date: shippingDate.toISOString(),
    })
    .eq('id', subscription_id)

  return NextResponse.json({ ok: true, payment })
}
