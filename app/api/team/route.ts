import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'
import { parseBody } from '@/lib/api'
import { sendMail } from '@/lib/email/resend'
import { teamInviteEmail, BASE_URL } from '@/lib/email/templates'
import { z } from 'zod'
import { createHash, randomBytes } from 'crypto'
import { checkApiLimit } from '@/lib/ratelimit'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ members: [], pendingInvitations: [] })

  const { data } = await admin
    .from('org_members')
    .select('id, user_id, role, created_at, force_password_change')
    .eq('org_id', membership.org.id)
    .order('created_at')

  const members = data
    ? await Promise.all(
        data.map(async (m) => {
          const { data: userData } = await admin.auth.admin.getUserById(m.user_id)
          return {
            id: m.id,
            userId: m.user_id,
            email: userData?.user?.email ?? '—',
            role: m.role,
            forcePasswordChange: m.force_password_change,
            createdAt: m.created_at,
          }
        })
      )
    : []

  // Invitaciones pendientes (no aceptadas y no expiradas)
  const { data: invitations } = await admin
    .from('team_invitations')
    .select('id, email, role, expires_at, created_at')
    .eq('org_id', membership.org.id)
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at')

  return NextResponse.json({ members, pendingInvitations: invitations ?? [] })
}

const createSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'usuario']),
})

export async function POST(request: NextRequest) {
  const rl = await checkApiLimit(request)
  if (rl.limited) return rl.response

  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, createSchema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Verificar que no sea ya miembro
  // Check all org members and their emails to see if this email is already in the team
  const { data: orgMembers } = await admin
    .from('org_members')
    .select('user_id')
    .eq('org_id', membership.org.id)

  if (orgMembers && orgMembers.length > 0) {
    const memberEmails = await Promise.all(
      orgMembers.map(async (m) => {
        const { data: userData } = await admin.auth.admin.getUserById(m.user_id)
        return userData?.user?.email
      })
    )
    if (memberEmails.includes(data.email)) {
      return NextResponse.json({ error: 'Este usuario ya es miembro del equipo.' }, { status: 409 })
    }
  }

  // Borrar invitación previa expirada para este email+org
  await admin
    .from('team_invitations')
    .delete()
    .eq('org_id', membership.org.id)
    .eq('email', data.email)
    .lt('expires_at', new Date().toISOString())

  const token = randomBytes(32).toString('base64url')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()

  const { error: insertError } = await admin.from('team_invitations').insert({
    org_id: membership.org.id,
    email: data.email,
    role: data.role,
    token_hash: tokenHash,
    expires_at: expiresAt,
    invited_by: membership.userId,
  })

  if (insertError) {
    if (insertError.code === '23505') {
      return NextResponse.json(
        { error: 'Ya hay una invitación pendiente para este email.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  const acceptLink = `${BASE_URL}/team/accept?token=${token}`

  try {
    await sendMail({
      to: data.email,
      subject: `Te invitaron a ${membership.org.name} en Loop`,
      html: teamInviteEmail({
        invitedBy: membership.userEmail ?? '',
        businessName: membership.org.name,
        role: data.role,
        acceptLink,
      }),
    })
  } catch {
    await admin.from('team_invitations').delete().eq('token_hash', tokenHash)
    return NextResponse.json({ error: 'No se pudo enviar el email. Intentá de nuevo.' }, { status: 500 })
  }

  await logAudit(admin, {
    orgId: membership.org.id,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'team.member_invited',
    entityType: 'team_invitation',
    entityId: data.email,
    metadata: { email: data.email, role: data.role },
  })

  return NextResponse.json({ ok: true, email: data.email })
}

const deleteSchema = z.object({
  userId: z.string().uuid().optional(),
  invitationId: z.string().uuid().optional(),
})

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, deleteSchema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ ok: true })

  if (data.invitationId) {
    await admin
      .from('team_invitations')
      .delete()
      .eq('org_id', membership.org.id)
      .eq('id', data.invitationId)

    return NextResponse.json({ ok: true })
  }

  if (data.userId) {
    if (data.userId === membership.userId) {
      return NextResponse.json({ error: 'No podés eliminar tu propio usuario' }, { status: 400 })
    }

    await admin.from('org_members').delete().eq('org_id', membership.org.id).eq('user_id', data.userId)

    await logAudit(admin, {
      orgId: membership.org.id,
      userId: membership.userId,
      userEmail: membership.userEmail,
      action: 'team.member_removed',
      entityType: 'org_member',
      entityId: data.userId,
      metadata: {},
    })
  }

  return NextResponse.json({ ok: true })
}
