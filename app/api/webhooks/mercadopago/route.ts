import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { logger } from '@/lib/logger'
import { mpWebhookPayloadSchema } from '@/lib/validations'
import { checkWebhookLimit } from '@/lib/ratelimit'
import { verifySignature, processWebhookEvent } from '@/lib/mercadopago-webhook'

export async function POST(request: NextRequest) {
  const rl = await checkWebhookLimit(request)
  if (rl.limited) return rl.response

  const rawBody = await request.text()

  const secret = process.env.MP_WEBHOOK_SECRET
  if (secret && !verifySignature(request, secret)) {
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

  try {
    await processWebhookEvent({ supabase, raw, type: type ?? '', resourceId, logPrefix: '[webhook/mp]' })
    return NextResponse.json({ ok: true })
  } catch (err) {
    logger.error('[webhook/mp] procesamiento fallido', { resourceId, type, error: String(err) })
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
