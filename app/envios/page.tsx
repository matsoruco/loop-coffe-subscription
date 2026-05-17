import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import EnviosClient from './EnviosClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import type { ClientWithSubscription } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function EnviosPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main"><EnviosClient pendingShipments={[]} inTransitShipments={[]} deliveredShipments={[]} /></div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Sidebar counts
  const { data: clients } = await supabase.from('clients').select('*, subscriptions(*)')
  const failedCount = (clients as ClientWithSubscription[] ?? [])
    .flatMap(c => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  // 1. Shipments in transit (status = 'shipped')
  const { data: inTransit } = await supabase
    .from('shipments')
    .select('*, subscription:subscriptions(*, clients(*))')
    .eq('status', 'shipped')
    .order('shipped_at', { ascending: false })

  // 2. Recently delivered (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const { data: delivered } = await supabase
    .from('shipments')
    .select('*, subscription:subscriptions(*, clients(*))')
    .eq('status', 'delivered')
    .gte('delivered_at', thirtyDaysAgo.toISOString())
    .order('delivered_at', { ascending: false })
    .limit(50)

  // 3. Pending shipments: active subscriptions due this week with no in-transit shipment
  const today = new Date()
  const weekEnd = new Date(today)
  weekEnd.setDate(today.getDate() + 7)

  const { data: dueSubs } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .eq('status', 'active')
    .lte('next_shipping_date', weekEnd.toISOString())
    .order('next_shipping_date', { ascending: true })

  const pendingShipments = []

  for (const sub of dueSubs ?? []) {
    // Skip if already in transit
    const { data: activeShipment } = await supabase
      .from('shipments')
      .select('id')
      .eq('subscription_id', sub.id)
      .eq('status', 'shipped')
      .limit(1)

    if (activeShipment && activeShipment.length > 0) continue

    // Last paid payment for display (optional)
    const { data: lastPaid } = await supabase
      .from('payments')
      .select('*')
      .eq('subscription_id', sub.id)
      .eq('status', 'paid')
      .order('payment_date', { ascending: false })
      .limit(1)

    pendingShipments.push({
      subscription: sub,
      client: sub.clients,
      lastPayment: lastPaid?.[0] ?? null,
    })
  }

  // Count pending for sidebar badge
  const pendingCount = pendingShipments.length + (inTransit ?? []).length

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} pendingShipmentsCount={pendingCount} />
      <div className="main">
        <EnviosClient
          pendingShipments={pendingShipments}
          inTransitShipments={inTransit ?? []}
          deliveredShipments={delivered ?? []}
        />
      </div>
    </div>
  )
}
