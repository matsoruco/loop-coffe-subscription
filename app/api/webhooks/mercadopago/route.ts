import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { nextCycleDate } from '@/lib/helpers'
import { fetchAuthorizedPayment, fetchPreapproval } from '@/lib/mercadopago'
import crypto from 'crypto'

async function notifyAdmin(message: string) {
  const webhookUrl = process.env.ADMIN_NOTIFY_WEBHOOK_URL
  if (!webhookUrl) return
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
    })
  } catch {
    // Non-critical — don't fail the webhook
  }
}

function parseSignature(header: string) {
  const chunks = header.split(',').map(part => part.trim())
  const values: Record<string, string> = {}
  for (const chunk of chunks) {
    const [key, value] = chunk.split('=')
    if (!key || !value) continue
    values[key] = value
  }
  return values
}

function verifySignature(request: NextRequest): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret) return true // skip in dev

  const xSignature = request.headers.get('x-signature')
  const xRequestId = request.headers.get('x-request-id')
  const dataId = request.nextUrl.searchParams.get('data.id') ?? request.nextUrl.searchParams.get('id') ?? ''
  if (!xSignature || !xRequestId || !dataId) return false

  const parts = parseSignature(xSignature)
  const ts = parts.ts ?? ''
  const v1 = parts.v1 ?? ''
  if (!ts || !v1) return false

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex')

  const expectedBuffer = Buffer.from(expected, 'hex')
  const receivedBuffer = Buffer.from(v1, 'hex')
  if (expectedBuffer.length !== receivedBuffer.length) return false

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text()

  if (!verifySignature(request)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { type, data } = payload as { type: string; data: { id: string } }
  const resourceId = data?.id

  if (!resourceId) return NextResponse.json({ ok: true })

  // Idempotency: log the event and skip if already processed
  const { data: existing } = await supabase
    .from('webhook_events')
    .select('id')
    .eq('mp_event_id', resourceId)
    .eq('type', type ?? '')
    .maybeSingle()

  if (existing) return NextResponse.json({ ok: true })

  await supabase.from('webhook_events').insert({
    mp_event_id: resourceId,
    type: type ?? 'unknown',
    payload,
  })

  if (type === 'subscription_preapproval') {
    const mpSub = await fetchPreapproval(resourceId)

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('mp_preapproval_id', resourceId)
      .single()

    if (!subscription) return NextResponse.json({ ok: true })

    if (mpSub.status === 'authorized') {
      const now = new Date()
      const next = nextCycleDate(now, subscription.frequency ?? 'monthly')

      // If this is the first payment, set shipping date to now so it appears
      // immediately as a pending shipment. Otherwise use next cycle date.
      const isFirstPayment = !subscription.first_payment_date
      const shippingDate = isFirstPayment ? now : next

      await supabase.from('subscriptions').update({
        status: 'active',
        first_payment_date: subscription.first_payment_date ?? now.toISOString(),
        next_payment_date: next.toISOString(),
        next_shipping_date: shippingDate.toISOString(),
      }).eq('id', subscription.id)

      await supabase.from('payments').upsert({
        subscription_id: subscription.id,
        amount: subscription.price,
        status: 'paid',
        payment_date: now.toISOString(),
        mp_payment_id: resourceId,
      }, { onConflict: 'mp_payment_id', ignoreDuplicates: true })
    } else if (mpSub.status === 'cancelled') {
      await supabase.from('subscriptions').update({ status: 'cancelled' }).eq('id', subscription.id)
    }
  }

  if (type === 'subscription_authorized_payment') {
    const mpPayment = await fetchAuthorizedPayment(resourceId)
    const preapprovalId = mpPayment.preapproval_id

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('mp_preapproval_id', preapprovalId)
      .single()

    if (!subscription) return NextResponse.json({ ok: true })

    if (mpPayment.status === 'approved') {
      const now = new Date()
      const next = nextCycleDate(now, subscription.frequency ?? 'monthly')

      await supabase.from('payments').upsert({
        subscription_id: subscription.id,
        amount: mpPayment.transaction_amount ?? subscription.price,
        status: 'paid',
        payment_date: now.toISOString(),
        mp_payment_id: String(resourceId),
      }, { onConflict: 'mp_payment_id', ignoreDuplicates: true })

      await supabase.from('subscriptions').update({
        status: 'active',
        next_payment_date: next.toISOString(),
        next_shipping_date: next.toISOString(),
      }).eq('id', subscription.id)
    } else if (mpPayment.status === 'rejected') {
      await supabase.from('payments').upsert({
        subscription_id: subscription.id,
        amount: subscription.price,
        status: 'failed',
        payment_date: new Date().toISOString(),
        mp_payment_id: String(resourceId),
      }, { onConflict: 'mp_payment_id', ignoreDuplicates: true })

      await supabase.from('subscriptions').update({ status: 'failed' }).eq('id', subscription.id)

      // Notify admin about failed payment
      const { data: clientInfo } = await supabase
        .from('clients')
        .select('name, email')
        .eq('id', subscription.client_id)
        .single()
      if (clientInfo) {
        await notifyAdmin(
          `⚠️ Cobro fallido\nCliente: ${clientInfo.name} (${clientInfo.email})\nMonto: $${subscription.price.toLocaleString('es-AR')}\nID: ${subscription.id}`
        )
      }
    }
  }

  return NextResponse.json({ ok: true })
}
