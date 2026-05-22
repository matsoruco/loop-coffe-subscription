import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireSuperAdmin } from '@/lib/admin-session'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await params
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ stats: null })

  const [clientsRes, subsRes, lastPaidRes, lastFailedRes] = await Promise.all([
    admin
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('org_id', orgId)
      .is('deleted_at', null),
    admin.from('subscriptions').select('status, price').eq('org_id', orgId),
    admin
      .from('payments')
      .select('payment_date, amount, subscriptions!inner(org_id)')
      .eq('subscriptions.org_id', orgId)
      .eq('status', 'paid')
      .order('payment_date', { ascending: false })
      .limit(1),
    admin
      .from('payments')
      .select('payment_date, amount, subscriptions!inner(org_id)')
      .eq('subscriptions.org_id', orgId)
      .eq('status', 'failed')
      .order('payment_date', { ascending: false })
      .limit(1),
  ])

  const subs = subsRes.data ?? []
  const count = (s: string) => subs.filter(x => x.status === s).length
  const mrr = subs.filter(s => s.status === 'active').reduce((sum, s) => sum + (s.price ?? 0), 0)

  return NextResponse.json({
    stats: {
      clients_count: clientsRes.count ?? 0,
      subs_active: count('active'),
      subs_paused: count('paused'),
      subs_pending: count('pending'),
      subs_failed: count('failed'),
      subs_cancelled: count('cancelled'),
      mrr,
      last_paid_payment: lastPaidRes.data?.[0]
        ? { date: lastPaidRes.data[0].payment_date, amount: lastPaidRes.data[0].amount }
        : null,
      last_failed_payment: lastFailedRes.data?.[0]
        ? { date: lastFailedRes.data[0].payment_date, amount: lastFailedRes.data[0].amount }
        : null,
    },
  })
}
