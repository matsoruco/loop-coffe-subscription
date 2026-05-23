import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const auth = request.headers.get('authorization')
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const now = new Date().toISOString()
  const cutoff24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const cutoff48h = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()

  // Borrar tokens de suscripción pública expirados hace más de 24h
  const { count: tokensDeleted } = await admin
    .from('public_signup_tokens')
    .delete({ count: 'exact' })
    .lt('expires_at', cutoff24h)

  // Cancelar subscriptions pending sin mp_preapproval_id creadas por flujo público hace +48h
  // (identificadas por no tener mp_preapproval_id y status=pending)
  const { count: subsExpired } = await admin
    .from('subscriptions')
    .update({ status: 'cancelled' }, { count: 'exact' })
    .eq('status', 'pending')
    .is('mp_preapproval_id', null)
    .lt('created_at', cutoff48h)

  console.log(`[cron/cleanup] tokens=${tokensDeleted} subs_expired=${subsExpired} at=${now}`)

  return NextResponse.json({ ok: true, tokensDeleted, subsExpired })
}
