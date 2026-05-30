import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getPublicOrgBySlug } from '@/lib/org'
import { parseBody } from '@/lib/api'
import { checkPublicLimit } from '@/lib/ratelimit'
import { z } from 'zod'
import { createHash, randomBytes } from 'crypto'

const schema = z.object({
  slug: z.string().min(1).max(50),
  email: z.string().email(),
  code: z.string().length(6).regex(/^\d{6}$/),
})

export async function POST(request: NextRequest) {
  const rl = await checkPublicLimit(request, 'pub-verify', 10, '1 m')
  if (rl.limited) return rl.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Resolver org (valida también que la página pública siga habilitada)
  const org = await getPublicOrgBySlug(admin, data.slug)
  if (!org) return NextResponse.json({ error: 'Código inválido o expirado.' }, { status: 400 })

  // Buscar token activo más reciente
  const { data: token } = await admin
    .from('public_signup_tokens')
    .select('*')
    .eq('org_id', org.id)
    .eq('email', data.email)
    .is('verified_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!token) {
    return NextResponse.json({ error: 'Código inválido o expirado.' }, { status: 400 })
  }

  // Invalidar si demasiados intentos
  if (token.attempts >= 5) {
    await admin.from('public_signup_tokens').delete().eq('id', token.id)
    return NextResponse.json({ error: 'Demasiados intentos. Solicitá un nuevo código.' }, { status: 400 })
  }

  const codeHash = createHash('sha256').update(data.code).digest('hex')

  if (codeHash !== token.code_hash) {
    await admin
      .from('public_signup_tokens')
      .update({ attempts: token.attempts + 1 })
      .eq('id', token.id)
    return NextResponse.json({ error: 'Código incorrecto.' }, { status: 400 })
  }

  // Código correcto: emitir verified_token (válido 30 min, single-use)
  const verifiedToken = randomBytes(32).toString('base64url')
  const verifiedTokenHash = createHash('sha256').update(verifiedToken).digest('hex')
  const newExpires = new Date(Date.now() + 30 * 60 * 1000).toISOString()

  await admin
    .from('public_signup_tokens')
    .update({
      verified_at: new Date().toISOString(),
      verified_token_hash: verifiedTokenHash,
      expires_at: newExpires,
    })
    .eq('id', token.id)

  return NextResponse.json({ ok: true, verified_token: verifiedToken })
}
