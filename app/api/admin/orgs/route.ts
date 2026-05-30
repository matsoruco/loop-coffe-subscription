import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { requireSuperAdmin } from '@/lib/admin-session'
import { logAudit } from '@/lib/audit'
import { sendMail } from '@/lib/email/resend'
import { accountApprovedEmail } from '@/lib/email/templates'

export async function GET() {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ orgs: [] })

  const { data: orgs } = await admin
    .from('organizations')
    .select('id, name, slug, status, created_at, billing_status, paid_until, billing_notes, plan')
    .order('created_at', { ascending: false })

  if (!orgs?.length) return NextResponse.json({ orgs: [] })

  const orgIds = orgs.map(o => o.id)

  // Métricas en paralelo
  const [membersRes, clientsRes, subsRes, paymentsRes] = await Promise.all([
    admin.from('org_members').select('org_id').in('org_id', orgIds),
    admin.from('clients').select('org_id').in('org_id', orgIds).is('deleted_at', null),
    admin.from('subscriptions').select('org_id, status, price').in('org_id', orgIds),
    admin
      .from('payments')
      .select('payment_date, status, subscription_id, subscriptions!inner(org_id)')
      .in('subscriptions.org_id', orgIds)
      .eq('status', 'paid')
      .order('payment_date', { ascending: false }),
  ])

  const membersCount = new Map<string, number>()
  for (const m of membersRes.data ?? []) {
    membersCount.set(m.org_id, (membersCount.get(m.org_id) ?? 0) + 1)
  }
  const clientsCount = new Map<string, number>()
  for (const c of clientsRes.data ?? []) {
    clientsCount.set(c.org_id, (clientsCount.get(c.org_id) ?? 0) + 1)
  }
  const activeSubs = new Map<string, number>()
  const failedSubs = new Map<string, number>()
  const mrr = new Map<string, number>()
  for (const s of subsRes.data ?? []) {
    if (s.status === 'active') {
      activeSubs.set(s.org_id, (activeSubs.get(s.org_id) ?? 0) + 1)
      mrr.set(s.org_id, (mrr.get(s.org_id) ?? 0) + (s.price ?? 0))
    } else if (s.status === 'failed') {
      failedSubs.set(s.org_id, (failedSubs.get(s.org_id) ?? 0) + 1)
    }
  }
  const lastPayment = new Map<string, string>()
  for (const p of (paymentsRes.data ?? []) as Array<{ payment_date: string | null; subscriptions: { org_id: string } | { org_id: string }[] }>) {
    const orgRef = Array.isArray(p.subscriptions) ? p.subscriptions[0] : p.subscriptions
    const orgId = orgRef?.org_id
    if (!orgId || !p.payment_date) continue
    if (!lastPayment.has(orgId)) lastPayment.set(orgId, p.payment_date)
  }

  const result = orgs.map(o => ({
    ...o,
    members_count: membersCount.get(o.id) ?? 0,
    clients_count: clientsCount.get(o.id) ?? 0,
    active_subs: activeSubs.get(o.id) ?? 0,
    failed_subs: failedSubs.get(o.id) ?? 0,
    mrr: mrr.get(o.id) ?? 0,
    last_payment_at: lastPayment.get(o.id) ?? null,
  }))

  return NextResponse.json({ orgs: result })
}

const updateSchema = z.object({
  orgId: z.string().uuid(),
  status: z.enum(['active', 'suspended', 'pending']).optional(),
  billing_status: z.enum(['up_to_date', 'overdue', 'free']).optional(),
  paid_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  billing_notes: z.string().max(2000).nullable().optional(),
  plan: z.enum(['mini', 'grow', 'pro']).optional(),
}).refine(
  v => v.status !== undefined || v.billing_status !== undefined || v.paid_until !== undefined || v.billing_notes !== undefined || v.plan !== undefined,
  { message: 'Sin campos para actualizar' }
)

export async function PATCH(request: NextRequest) {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const { data, error } = await parseBody(request, updateSchema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ ok: true })

  const update: Record<string, unknown> = {}
  if (data.status !== undefined) update.status = data.status
  if (data.billing_status !== undefined) update.billing_status = data.billing_status
  if (data.paid_until !== undefined) update.paid_until = data.paid_until
  if (data.billing_notes !== undefined) update.billing_notes = data.billing_notes
  if (data.plan !== undefined) update.plan = data.plan

  // Si se está activando la organización, obtenemos su nombre y miembros para notificarles
  let shouldNotify = false
  let orgName = ''
  const membersEmails: string[] = []

  if (data.status === 'active') {
    const { data: orgData } = await admin
      .from('organizations')
      .select('name, status')
      .eq('id', data.orgId)
      .single()

    if (orgData && orgData.status !== 'active') {
      shouldNotify = true
      orgName = orgData.name

      const { data: members } = await admin
        .from('org_members')
        .select('user_id')
        .eq('org_id', data.orgId)

      if (members && members.length > 0) {
        const emails = await Promise.all(
          members.map(async (m) => {
            const { data: userData } = await admin.auth.admin.getUserById(m.user_id)
            return userData?.user?.email
          })
        )
        membersEmails.push(...emails.filter((e): e is string => !!e))
      }

    }
  }

  const { error: dbError } = await admin.from('organizations').update(update).eq('id', data.orgId)
  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 })

  // Enviar correos si la base de datos se actualizó correctamente y se debe notificar
  if (shouldNotify && membersEmails.length > 0) {
    await Promise.all(
      membersEmails.map(async (email) => {
        try {
          await sendMail({
            to: email,
            subject: `¡Tu cuenta de ${orgName} ha sido activada!`,
            html: accountApprovedEmail(orgName),
          })
        } catch (mailError) {
          console.error(`Error al enviar mail de activación a ${email}:`, mailError)
        }
      })
    )
  }

  // Audit
  if (data.status !== undefined) {
    await logAudit(admin, {
      orgId: data.orgId,
      userId: null,
      userEmail: auth.email,
      action: 'super_admin.org_status_changed',
      entityType: 'organization',
      entityId: data.orgId,
      metadata: { new_status: data.status },
    })
  }
  if (data.billing_status !== undefined || data.paid_until !== undefined || data.billing_notes !== undefined || data.plan !== undefined) {
    await logAudit(admin, {
      orgId: data.orgId,
      userId: null,
      userEmail: auth.email,
      action: 'super_admin.billing_updated',
      entityType: 'organization',
      entityId: data.orgId,
      metadata: {
        billing_status: data.billing_status,
        paid_until: data.paid_until,
        plan: data.plan,
        billing_notes: data.billing_notes ? '(set)' : undefined,
      },
    })
  }

  return NextResponse.json({ ok: true })
}
