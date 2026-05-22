import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import { createClient } from '@/lib/supabase/server'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import { getOrgMembership } from '@/lib/org'
import ReportesClient from './ReportesClient'
import { IconLock } from '@tabler/icons-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ReportesPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main">
          <TopBar title="Reportes" subtitle="Indicadores clave de suscripciones" />
          <div className="content"><div className="module-card">Configurá Supabase para ver reportes reales.</div></div>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) redirect('/login')
  if (membership.role !== 'admin') redirect('/dashboard')

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  sixMonthsAgo.setDate(1)

  const [{ data: clients }, { data: subscriptions }, { data: payments }] = await Promise.all([
    supabase.from('clients').select('id, subscriptions(status)'),
    supabase.from('subscriptions').select('status, price, frequency, created_at'),
    supabase
      .from('payments')
      .select('status, amount, payment_date, subscription_id')
      .gte('payment_date', sixMonthsAgo.toISOString())
      .order('payment_date', { ascending: true }),
  ])

  const failedCount = (clients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length


  const allSubs = subscriptions ?? []
  const active = allSubs.filter(s => s.status === 'active').length
  const projected = allSubs
    .filter(s => s.status === 'active' || s.status === 'pending')
    .reduce((sum, s) => sum + s.price, 0)
  const paidTotal = (payments ?? [])
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0)

  // MRR: suma de precios de suscripciones activas
  const mrr = allSubs.filter(s => s.status === 'active').reduce((sum, s) => sum + s.price, 0)

  // Churn mensual: canceladas este mes / total activas al inicio del mes
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const cancelledThisMonth = allSubs.filter(
    s => s.status === 'cancelled' && s.created_at && new Date(s.created_at) >= startOfMonth
  ).length
  const churnRate = active + cancelledThisMonth > 0
    ? Math.round((cancelledThisMonth / (active + cancelledThisMonth)) * 100)
    : 0

  // Tasa de activación: activas / total creadas en últimos 30 días
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const createdLast30 = allSubs.filter(s => s.created_at && new Date(s.created_at) >= thirtyDaysAgo).length
  const activatedLast30 = allSubs.filter(
    s => s.status === 'active' && s.created_at && new Date(s.created_at) >= thirtyDaysAgo
  ).length
  const activationRate = createdLast30 > 0 ? Math.round((activatedLast30 / createdLast30) * 100) : 0

  // Group payments by month (YYYY-MM)
  const monthlyMap: Record<string, { paid: number; failed: number }> = {}
  for (const p of payments ?? []) {
    if (!p.payment_date) continue
    const ym = p.payment_date.slice(0, 7)
    if (!monthlyMap[ym]) monthlyMap[ym] = { paid: 0, failed: 0 }
    if (p.status === 'paid') monthlyMap[ym].paid += p.amount
    else if (p.status === 'failed') monthlyMap[ym].failed += p.amount
  }

  // Ensure all 6 months present even if no data
  const monthly: { month: string; paid: number; failed: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const ym = d.toISOString().slice(0, 7)
    monthly.push({ month: ym, paid: monthlyMap[ym]?.paid ?? 0, failed: monthlyMap[ym]?.failed ?? 0 })
  }

  return (
    <div className="app">
      <Sidebar userEmail={membership.userEmail ?? ''} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Reportes" subtitle="Indicadores clave de suscripciones" />
        <ReportesClient
          kpis={{ active, projected, paidTotal, failedCount, mrr, churnRate, activationRate }}
          monthly={monthly}
          payments={payments ?? []}
        />
      </div>
    </div>
  )
}
