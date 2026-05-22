import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { firstOfNextMonth } from '@/lib/helpers'
import { fetchAuthorizedPayment, fetchPreapproval } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'
import { mpWebhookPayloadSchema } from '@/lib/validations'
import { checkWebhookLimit } from '@/lib/ratelimit'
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
  const rl = await checkWebhookLimit(request)
  if (rl.limited) return rl.response

  const rawBody = await request.text()

  if (!verifySignature(request)) {
    logger.warn('[webhook/mp] firma inválida')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let raw: unknown
  try {
    raw = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = mpWebhookPayloadSchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ ok: true }) // Ignorar eventos con formato desconocido

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true }) // dev sin vars

  const { type, data } = parsed.data
  const resourceId = data?.id

  if (!resourceId) return NextResponse.json({ ok: true })

  logger.info('[webhook/mp] recibido', { type, resourceId })

  // Idempotencia: skip si el evento ya fue procesado exitosamente
  const { data: existing } = await supabase
    .from('webhook_events')
    .select('id, processed_at, attempts')
    .eq('mp_event_id', resourceId)
    .eq('type', type ?? '')
    .maybeSingle()

  if (existing?.processed_at) {
    logger.info('[webhook/mp] evento ya procesado, ignorando', { type, resourceId })
    return NextResponse.json({ ok: true })
  }

  // Insertar o reusar el registro (puede existir con processed_at=null si falló antes)
  let eventId: string
  if (existing) {
    eventId = existing.id
    await supabase.from('webhook_events')
      .update({ payload: raw, attempts: (existing.attempts ?? 0) + 1 })
      .eq('id', eventId)
  } else {
    const { data: inserted } = await supabase.from('webhook_events').insert({
      mp_event_id: resourceId,
      type: type ?? 'unknown',
      payload: raw,
      attempts: 1,
    }).select('id').single()
    eventId = inserted?.id
  }

  try {
    if (type === 'subscription_preapproval') {
      const mpSub = await fetchPreapproval(resourceId)

      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('mp_preapproval_id', resourceId)
        .single()

      if (subscription) {
        if (mpSub.status === 'authorized') {
          logger.info('[webhook/mp] preapproval autorizado', { subscriptionId: subscription.id })
          const now = new Date()
          const next = firstOfNextMonth(now)

          const isFirstPayment = !subscription.first_payment_date
          const shippingDate = (isFirstPayment && subscription.start_mode === 'express') ? now : next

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
          logger.info('[webhook/mp] preapproval cancelado', { subscriptionId: subscription.id })
          await supabase.from('subscriptions').update({ status: 'cancelled' }).eq('id', subscription.id)
        }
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

      if (subscription) {
        if (mpPayment.status === 'approved') {
          logger.info('[webhook/mp] pago aprobado', { subscriptionId: subscription.id, resourceId })
          const now = new Date()
          const next = firstOfNextMonth(now)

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
          logger.warn('[webhook/mp] pago rechazado', { subscriptionId: subscription.id, resourceId })
          await supabase.from('payments').upsert({
            subscription_id: subscription.id,
            amount: subscription.price,
            status: 'failed',
            payment_date: new Date().toISOString(),
            mp_payment_id: String(resourceId),
          }, { onConflict: 'mp_payment_id', ignoreDuplicates: true })

          await supabase.from('subscriptions').update({ status: 'failed' }).eq('id', subscription.id)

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
    }

    // Marcar como procesado exitosamente solo si todo salió bien
    if (eventId) {
      await supabase.from('webhook_events')
        .update({ processed_at: new Date().toISOString() })
        .eq('id', eventId)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    // Guardar el error para diagnóstico y devolver 500 para que MP reintente
    if (eventId) {
      await supabase.from('webhook_events')
        .update({ error: String(err) })
        .eq('id', eventId)
    }
    logger.error('[webhook/mp] procesamiento fallido', { resourceId, type, error: String(err) })
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
