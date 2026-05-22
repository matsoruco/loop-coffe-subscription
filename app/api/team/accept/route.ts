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

  const { data: invitation } = await admin
    .from('team_invitations')
    .select('*, organizations(name)')
    .eq('token_hash', tokenHash)
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (!invitation) {
    return NextResponse.json(
      { error: 'La invitación expiró o ya fue usada.' },
      { status: 400 }
    )
  }

  // Crear usuario en Supabase Auth (o reusar si ya existe)
  let userId: string

  const { data: newUser, error: authError } = await admin.auth.admin.createUser({
    email: invitation.email,
    password: data.password,
    email_confirm: true,
  })

  if (authError) {
    if (!authError.message.toLowerCase().includes('already')) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }
    // Usuario ya existe: buscar su id
    const { data: users } = await admin.auth.admin.listUsers()
    const existing = users?.users?.find(u => u.email === invitation.email)
    if (!existing) return NextResponse.json({ error: 'No se pudo encontrar el usuario' }, { status: 500 })
    userId = existing.id
  } else {
    userId = newUser.user.id
  }

  // Verificar que no sea ya miembro de esta org
  const { data: existingMember } = await admin
    .from('org_members')
    .select('id')
    .eq('org_id', invitation.org_id)
    .eq('user_id', userId)
    .maybeSingle()

  if (!existingMember) {
    const { error: memberError } = await admin.from('org_members').insert({
      org_id: invitation.org_id,
      user_id: userId,
      role: invitation.role,
      force_password_change: false,
    })

    if (memberError) return NextResponse.json({ error: memberError.message }, { status: 400 })
  }

  // Marcar invitación como aceptada
  await admin
    .from('team_invitations')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invitation.id)

  return NextResponse.json({ ok: true, email: invitation.email })
}

// GET: obtener info de la invitación para mostrar en la UI antes de aceptar
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'Token requerido' }, { status: 400 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const tokenHash = createHash('sha256').update(token).digest('hex')

  const { data: invitation } = await admin
    .from('team_invitations')
    .select('email, role, org_id, expires_at, accepted_at, organizations(name)')
    .eq('token_hash', tokenHash)
    .maybeSingle()

  if (!invitation) return NextResponse.json({ error: 'Invitación no encontrada' }, { status: 404 })
  if (invitation.accepted_at) return NextResponse.json({ error: 'Esta invitación ya fue aceptada' }, { status: 400 })
  if (new Date(invitation.expires_at) < new Date()) return NextResponse.json({ error: 'Esta invitación expiró' }, { status: 400 })

  const org = invitation.organizations as unknown as { name: string } | null

  return NextResponse.json({
    email: invitation.email,
    role: invitation.role,
    businessName: org?.name ?? '',
  })
}
