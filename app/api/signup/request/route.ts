import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendMail } from '@/lib/email/resend'
import { signupConfirmEmail, BASE_URL } from '@/lib/email/templates'
import { parseBody } from '@/lib/api'
import { z } from 'zod'
import { createHash, randomBytes } from 'crypto'
import { checkEmailLimit, setEmailLimitCookie } from '@/lib/ratelimit'
import { RESERVED_SLUGS } from '@/lib/reserved-slugs'

const schema = z.object({
  email: z.string().email(),
  business_name: z.string().min(1).max(200),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, 'Slug inválido'),
})

export async function POST(request: NextRequest) {
  const limit = await checkEmailLimit(request, 'signup')
  if (limit.limited) return limit.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  if (RESERVED_SLUGS.has(data.slug)) {
    return NextResponse.json({ error: 'Ese nombre no está disponible. Elegí otro.' }, { status: 409 })
  }

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Verificar slug disponible
  const { data: existingOrg } = await admin
    .from('organizations')
    .select('id')
    .eq('slug', data.slug)
    .maybeSingle()

  if (existingOrg) {
    return NextResponse.json({ error: 'El slug ya está en uso. Elegí otro nombre.' }, { status: 409 })
  }

  // Verificar que no haya ya un signup pendiente no expirado para este email
  await admin
    .from('pending_signups')
    .delete()
    .eq('email', data.email)
    .lt('confirmed_at', 'now()')
    .is('confirmed_at', null)
    .lt('expires_at', 'now()')

  const token = randomBytes(32).toString('base64url')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

  const { error: insertError } = await admin.from('pending_signups').insert({
    email: data.email,
    business_name: data.business_name,
    slug: data.slug,
    token_hash: tokenHash,
    expires_at: expiresAt,
  })

  if (insertError) {
    if (insertError.code === '23505') {
      return NextResponse.json(
        { error: 'Ya hay una solicitud pendiente para este email. Revisá tu casilla.' },
        { status: 409 }
      )
    }
    console.error('[signup/request] insert error:', insertError.message)
    return NextResponse.json({ error: 'No se pudo procesar tu solicitud. Intentá de nuevo.' }, { status: 500 })
  }

  const confirmLink = `${BASE_URL}/signup/confirm?token=${token}`

  try {
    await sendMail({
      to: data.email,
      subject: `Confirmá tu cuenta en Loop — ${data.business_name}`,
      html: signupConfirmEmail(confirmLink, data.business_name),
    })
  } catch {
    await admin.from('pending_signups').delete().eq('token_hash', tokenHash)
    return NextResponse.json({ error: 'No se pudo enviar el email. Intentá de nuevo.' }, { status: 500 })
  }

  const response = NextResponse.json({ ok: true })
  setEmailLimitCookie(response, 'signup')
  return response
}
