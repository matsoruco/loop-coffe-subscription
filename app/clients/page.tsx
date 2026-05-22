import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import ClientsClient from './ClientsClient'
import type { ClientWithSubscription } from '@/lib/types'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main"><ClientsClient clients={[]} initialStatus="todos" /></div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: clients } = await supabase
    .from('clients')
    .select('*, subscriptions(*)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  const allSubs = (clients as ClientWithSubscription[] ?? []).flatMap(c => c.subscriptions)
  const failedCount = allSubs.filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  const params = await searchParams
  const initialStatus = params.status ?? 'todos'

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <ClientsClient
          clients={(clients as ClientWithSubscription[]) ?? []}
          initialStatus={initialStatus}
        />
      </div>
    </div>
  )
}
