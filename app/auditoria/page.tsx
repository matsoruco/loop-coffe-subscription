import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import AuditoriaClient from './AuditoriaClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import { IconLock } from '@tabler/icons-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AuditoriaPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" />
        <div className="main">
          <TopBar title="Auditoría" subtitle="Registro de acciones" />
          <div className="content"><div className="module-card">Configurá Supabase para ver el log de auditoría.</div></div>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) redirect('/login')
  if (membership.role !== 'admin') redirect('/dashboard')

  const { data: allClients } = await supabase.from('clients').select('subscriptions(status)')
  const failedCount = (allClients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (allClients ?? []).length

  return (
    <div className="app">
      <Sidebar userEmail={membership.userEmail ?? ''} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Auditoría" subtitle="Registro de acciones del sistema" />
        <AuditoriaClient />
      </div>
    </div>
  )
}
