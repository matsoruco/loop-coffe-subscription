import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import DashboardClient from './DashboardClient'
import type { ClientWithSubscription, SubscriptionWithClient } from '@/lib/types'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main"><DashboardClient clients={[]} weekShipments={[]} upcomingPayments={[]} upcomingNext7={[]} failedWithDunning={[]} /></div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // All clients with their subscriptions
  const { data: clients } = await supabase
    .from('clients')
    .select('*, subscriptions(*)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  // Subscriptions due for shipping this week
  const today = new Date()
  const weekEnd = new Date(today)
  weekEnd.setDate(today.getDate() + 7)

  const { data: weekShipments } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .lte('next_shipping_date', weekEnd.toISOString())
    .eq('status', 'active')
    .order('next_shipping_date', { ascending: true })

  // Subscriptions with payment due in the next 3 days
  const threeDaysLater = new Date(today)
  threeDaysLater.setDate(today.getDate() + 3)
  const { data: upcomingPayments } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .gte('next_payment_date', today.toISOString())
    .lte('next_payment_date', threeDaysLater.toISOString())
    .eq('status', 'active')

  // Próximos cobros en los próximos 7 días
  const { data: upcomingNext7 } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .gte('next_payment_date', today.toISOString())
    .lte('next_payment_date', weekEnd.toISOString())
    .eq('status', 'active')
    .order('next_payment_date', { ascending: true })

  // Cobros fallidos con info de cliente y último intento de dunning
  const { data: failedSubs } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .eq('status', 'failed')
    .order('next_payment_date', { ascending: true })

  // Último dunning attempt por suscripción
  const failedSubIds = (failedSubs ?? []).map((s: SubscriptionWithClient) => s.id)
  const { data: dunningAttempts } = failedSubIds.length > 0
    ? await supabase
        .from('dunning_attempts')
        .select('subscription_id, sent_at, attempt_number')
        .in('subscription_id', failedSubIds)
        .order('sent_at', { ascending: false })
    : { data: [] }

  const lastDunningBySub: Record<string, { sent_at: string; attempt_number: number }> = {}
  for (const a of (dunningAttempts ?? [])) {
    if (!lastDunningBySub[a.subscription_id]) {
      lastDunningBySub[a.subscription_id] = { sent_at: a.sent_at, attempt_number: a.attempt_number }
    }
  }

  const clientsCount = (clients ?? []).length

  return (
    <div className="app">
      <Sidebar
        userEmail={user.email}
        failedCount={(clients as ClientWithSubscription[] ?? [])
          .flatMap(c => c.subscriptions)
          .filter(s => s.status === 'failed').length}
        clientsCount={clientsCount}
      />
      <div className="main">
        <DashboardClient
          clients={(clients as ClientWithSubscription[]) ?? []}
          weekShipments={(weekShipments as SubscriptionWithClient[]) ?? []}
          upcomingPayments={(upcomingPayments as SubscriptionWithClient[]) ?? []}
          upcomingNext7={(upcomingNext7 as SubscriptionWithClient[]) ?? []}
          failedWithDunning={(failedSubs as SubscriptionWithClient[] ?? []).map(s => ({
            ...s,
            lastDunning: lastDunningBySub[s.id] ?? null,
          }))}
        />
      </div>
    </div>
  )
}
