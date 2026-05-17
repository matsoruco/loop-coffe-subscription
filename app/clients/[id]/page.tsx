import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import FichaClient from './FichaClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  if (!hasSupabaseEnv()) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { id } = await params

  const { data: client } = await supabase
    .from('clients')
    .select('*, subscriptions(*)')
    .eq('id', id)
    .single()

  if (!client) notFound()

  const subIds = client.subscriptions.map((s: { id: string }) => s.id)

  const [{ data: payments }, { data: shipments }] = await Promise.all([
    supabase
      .from('payments')
      .select('*')
      .in('subscription_id', subIds.length > 0 ? subIds : ['none'])
      .order('payment_date', { ascending: false }),
    supabase
      .from('shipments')
      .select('*, pickup_points(*)')
      .in('subscription_id', subIds.length > 0 ? subIds : ['none'])
      .order('shipped_at', { ascending: false }),
  ])

  const { data: allClients } = await supabase
    .from('clients')
    .select('subscriptions(status)')

  const failedCount = (allClients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter((s: { status: string }) => s.status === 'failed').length
  const clientsCount = (allClients ?? []).length

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <FichaClient
          client={client}
          payments={payments ?? []}
          shipments={shipments ?? []}
        />
      </div>
    </div>
  )
}
