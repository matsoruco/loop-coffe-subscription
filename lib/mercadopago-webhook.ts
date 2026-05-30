import { NextRequest } from 'next/server'
import { SupabaseClient } from '@supabase/supabase-js'
import { firstOfNextMonth } from '@/lib/helpers'
import { fetchAuthorizedPayment, fetchPreapproval } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'
import crypto from 'crypto'

export async function notifyAdmin(message: string) {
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

/** Verifica la firma HMAC del webhook de MercadoPago contra el secret dado. */
export function verifySignature(request: NextRequest, secret: string): boolean {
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

type ProcessParams = {
  supabase: SupabaseClient
  raw: unknown
  type: string
  resourceId: string
  accessToken?: string
  /** Si se provee, las suscripciones se buscan scoped a esta org. */
  orgId?: string
  logPrefix?: string
}

/**
 * Procesa un evento de webhook de MercadoPago: idempotencia + actualización de
 * suscripciones/pagos. Devuelve `{ ok }` o lanza para que el caller devuelva 500
 * y MP reintente. Centraliza la lógica antes duplicada entre el webhook global y
 * el webhook por org (`[orgSlug]`).
 */
export async function processWebhookEvent({
  supabase,
  raw,
  type,
  resourceId,
  accessToken,
  orgId,
  logPrefix = '[webhook/mp]',
}: ProcessParams): Promise<{ alreadyProcessed: boolean }> {
  // Idempotencia: skip si el evento ya fue procesado exitosamente
  const { data: existing } = await supabase
    .from('webhook_events')
    .select('id, processed_at, attempts')
    .eq('mp_event_id', resourceId)
    .eq('type', type ?? '')
    .maybeSingle()

  if (existing?.processed_at) {
    logger.info(`${logPrefix} evento ya procesado, ignorando`, { type, resourceId })
    return { alreadyProcessed: true }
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

  const findSubscription = (column: 'mp_preapproval_id', value: string) => {
    let q = supabase.from('subscriptions').select('*').eq(column, value)
    if (orgId) q = q.eq('org_id', orgId)
    return q.single()
  }

  try {
    if (type === 'subscription_preapproval') {
      const mpSub = await fetchPreapproval(resourceId, accessToken)
      const { data: subscription } = await findSubscription('mp_preapproval_id', resourceId)

      if (subscription) {
        if (mpSub.status === 'authorized') {
          logger.info(`${logPrefix} preapproval autorizado`, { subscriptionId: subscription.id })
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
          logger.info(`${logPrefix} preapproval cancelado`, { subscriptionId: subscription.id })
          await supabase.from('subscriptions').update({ status: 'cancelled' }).eq('id', subscription.id)
        }
      }
    }

    if (type === 'subscription_authorized_payment') {
      const mpPayment = await fetchAuthorizedPayment(resourceId, accessToken)
      const { data: subscription } = await findSubscription('mp_preapproval_id', mpPayment.preapproval_id)

      if (subscription) {
        if (mpPayment.status === 'approved') {
          logger.info(`${logPrefix} pago aprobado`, { subscriptionId: subscription.id, resourceId })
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
          logger.warn(`${logPrefix} pago rechazado`, { subscriptionId: subscription.id, resourceId })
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

    return { alreadyProcessed: false }
  } catch (err) {
    // Guardar el error para diagnóstico y re-lanzar para que el caller devuelva 500
    if (eventId) {
      await supabase.from('webhook_events').update({ error: String(err) }).eq('id', eventId)
    }
    throw err
  }
}
