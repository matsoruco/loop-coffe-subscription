import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import NewSubscriptionPageClient from './NewSubscriptionPageClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export default async function NewClientPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main"><NewSubscriptionPageClient /></div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: clients } = await supabase
    .from('clients')
    .select('subscriptions(status)')

  const failedCount = (clients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <NewSubscriptionPageClient />
      </div>
    </div>
  )
}
