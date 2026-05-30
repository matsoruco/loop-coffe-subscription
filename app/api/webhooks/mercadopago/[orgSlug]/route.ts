import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { logger } from '@/lib/logger'
import { mpWebhookPayloadSchema } from '@/lib/validations'
import { checkWebhookLimit } from '@/lib/ratelimit'
import { getOrgBySlug } from '@/lib/org'
import { verifySignature, processWebhookEvent } from '@/lib/mercadopago-webhook'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgSlug: string }> }
) {
  const { orgSlug } = await params

  const rl = await checkWebhookLimit(request)
  if (rl.limited) return rl.response

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true }) // dev sin vars

  const org = await getOrgBySlug(supabase, orgSlug)
  if (!org) {
    logger.warn('[webhook/mp/slug] org no encontrado', { orgSlug })
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const rawBody = await request.text()

  // Verificar firma usando el secret del org, con fallback al env var
  const secret = org.mp_webhook_secret ?? process.env.MP_WEBHOOK_SECRET
  if (secret && !verifySignature(request, secret)) {
    logger.warn('[webhook/mp/slug] firma inválida', { orgSlug })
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

  const { type, data } = parsed.data
  const resourceId = data?.id
  if (!resourceId) return NextResponse.json({ ok: true })

  logger.info('[webhook/mp/slug] recibido', { type, resourceId, orgSlug })

  try {
    await processWebhookEvent({
      supabase,
      raw,
      type: type ?? '',
      resourceId,
      accessToken: org.mp_access_token ?? process.env.MP_ACCESS_TOKEN,
      orgId: org.id,
      logPrefix: '[webhook/mp/slug]',
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    logger.error('[webhook/mp/slug] procesamiento fallido', { resourceId, type, orgSlug, error: String(err) })
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
