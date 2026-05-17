import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import DashboardClient from './DashboardClient'
import type { ClientWithSubscription, Subscription, SubscriptionWithClient } from '@/lib/types'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main"><DashboardClient clients={[]} weekShipments={[]} upcomingPayments={[]} /></div>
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
        />
      </div>
    </div>
  )
}
