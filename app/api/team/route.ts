import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'
import { parseBody } from '@/lib/api'
import { z } from 'zod'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ members: [] })

  const { data } = await admin
    .from('org_members')
    .select('id, user_id, role, created_at, force_password_change')
    .eq('org_id', membership.org.id)
    .order('created_at')

  if (!data) return NextResponse.json({ members: [] })

  // Fetch emails from auth.users for each member
  const members = await Promise.all(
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

  return NextResponse.json({ members })
}

const createSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'usuario']),
})

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, createSchema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Generate temp password
  const tempPassword = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6).toUpperCase() + '!'

  // Create Supabase Auth user
  const { data: newUser, error: authError } = await admin.auth.admin.createUser({
    email: data.email,
    password: tempPassword,
    email_confirm: true,
  })

  if (authError) {
    // If user already exists in auth, try to find them
    if (!authError.message.includes('already')) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }
  }

  const userId = newUser?.user?.id
  if (!userId) return NextResponse.json({ error: 'No se pudo crear el usuario' }, { status: 500 })

  const { error: memberError } = await admin.from('org_members').insert({
    org_id: membership.org.id,
    user_id: userId,
    role: data.role,
    force_password_change: true,
  })

  if (memberError) return NextResponse.json({ error: memberError.message }, { status: 400 })

  await logAudit(admin, {
    orgId: membership.org.id,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'team.member_added',
    entityType: 'org_member',
    entityId: userId,
    metadata: { email: data.email, role: data.role },
  })

  return NextResponse.json({ ok: true, tempPassword, email: data.email })
}

const deleteSchema = z.object({ userId: z.string().uuid() })

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, deleteSchema)
  if (error) return error

  if (data.userId === membership.userId) {
    return NextResponse.json({ error: 'No podés eliminar tu propio usuario' }, { status: 400 })
  }

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ ok: true })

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

  return NextResponse.json({ ok: true })
}
