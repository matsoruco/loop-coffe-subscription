import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { z } from 'zod'
import { createHash } from 'crypto'

const schema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
})

export async function POST(request: NextRequest) {
  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const tokenHash = createHash('sha256').update(data.token).digest('hex')

  const { data: pending } = await admin
    .from('pending_signups')
    .select('*')
    .eq('token_hash', tokenHash)
    .is('confirmed_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (!pending) {
    return NextResponse.json(
      { error: 'El link expiró o ya fue usado. Solicitá un nuevo registro.' },
      { status: 400 }
    )
  }

  // Verificar slug aún disponible
  const { data: existingOrg } = await admin
    .from('organizations')
    .select('id')
    .eq('slug', pending.slug)
    .maybeSingle()

  if (existingOrg) {
    return NextResponse.json(
      { error: 'El slug ya fue tomado. Volvé a registrarte con otro nombre.' },
      { status: 409 }
    )
  }

  // Crear usuario en Supabase Auth
  const { data: newUser, error: authError } = await admin.auth.admin.createUser({
    email: pending.email,
    password: data.password,
    email_confirm: true,
  })

  if (authError) {
    if (authError.message.toLowerCase().includes('already')) {
      return NextResponse.json({ error: 'Ya existe una cuenta con ese email.' }, { status: 409 })
    }
    console.error('[signup/confirm] auth error:', authError.message)
    return NextResponse.json({ error: 'No se pudo crear la cuenta. Intentá de nuevo.' }, { status: 400 })
  }

  const userId = newUser.user.id

  // Crear organización
  const { data: org, error: orgError } = await admin
    .from('organizations')
    .insert({ name: pending.business_name, slug: pending.slug, status: 'pending' })
    .select()
    .single()

  if (orgError) {
    await admin.auth.admin.deleteUser(userId)
    return NextResponse.json({ error: orgError.message }, { status: 500 })
  }

  // Crear org_member admin
  await admin.from('org_members').insert({ org_id: org.id, user_id: userId, role: 'admin' })

  // Crear business_config inicial
  await admin.from('business_config').insert({ org_id: org.id, business_name: pending.business_name })

  // Marcar token como usado
  await admin
    .from('pending_signups')
    .update({ confirmed_at: new Date().toISOString() })
    .eq('id', pending.id)

  return NextResponse.json({ ok: true, email: pending.email })
}
