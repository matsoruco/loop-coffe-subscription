import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendMail } from '@/lib/email/resend'
import { publicSignupCodeEmail } from '@/lib/email/templates'
import { parseBody } from '@/lib/api'
import { checkPublicLimit } from '@/lib/ratelimit'
import { z } from 'zod'
import { createHash, randomInt } from 'crypto'

const schema = z.object({
  slug: z.string().min(1).max(50),
  email: z.string().email(),
})

export async function POST(request: NextRequest) {
  const rl = await checkPublicLimit(request, 'pub-code', 5, '1 h')
  if (rl.limited) return rl.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Validar org: existe, activa, MP configurado, página pública habilitada
  const { data: org } = await admin
    .from('organizations')
    .select('id, mp_access_token, business_config(public_subscription_enabled, public_subscription_path, business_name)')
    .eq('slug', data.slug)
    .maybeSingle()

  if (!org) return NextResponse.json({ error: 'Página no disponible.' }, { status: 404 })

  const config = Array.isArray(org.business_config) ? org.business_config[0] : org.business_config
  if (!config?.public_subscription_enabled || !org.mp_access_token) {
    return NextResponse.json({ error: 'Página no disponible.' }, { status: 404 })
  }

  const businessName: string = config.business_name ?? data.slug

  // Limitar 5 códigos por email por día por org
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await admin
    .from('public_signup_tokens')
    .select('id', { count: 'exact', head: true })
    .eq('org_id', org.id)
    .eq('email', data.email)
    .gte('created_at', since)

  if ((count ?? 0) >= 5) {
    return NextResponse.json(
      { error: 'Demasiados intentos con ese email. Volvé a intentar mañana.' },
      { status: 429 }
    )
  }

  // Limpiar tokens anteriores del mismo email+org no verificados y expirados
  await admin
    .from('public_signup_tokens')
    .delete()
    .eq('org_id', org.id)
    .eq('email', data.email)
    .is('verified_at', null)
    .lt('expires_at', new Date().toISOString())

  const code = randomInt(100000, 999999).toString()
  const codeHash = createHash('sha256').update(code).digest('hex')
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null

  const { error: insertError } = await admin.from('public_signup_tokens').insert({
    org_id: org.id,
    email: data.email,
    code_hash: codeHash,
    expires_at: expiresAt,
    ip,
  })

  if (insertError) {
    console.error('[public/signup/request-code] insert error:', insertError.message)
    return NextResponse.json({ error: 'No se pudo procesar la solicitud.' }, { status: 500 })
  }

  try {
    await sendMail({
      to: data.email,
      subject: `Tu código de verificación — ${businessName}`,
      html: publicSignupCodeEmail(code, businessName),
    })
  } catch {
    await admin.from('public_signup_tokens').delete().eq('org_id', org.id).eq('email', data.email).eq('code_hash', codeHash)
    return NextResponse.json({ error: 'No se pudo enviar el email. Intentá de nuevo.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
