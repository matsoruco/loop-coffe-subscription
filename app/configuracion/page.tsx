import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import ConfiguracionClient from './ConfiguracionClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import { getOrgMembership } from '@/lib/org'

export const dynamic = 'force-dynamic'

export default async function ConfiguracionPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main">
          <TopBar title="Configuración" subtitle="Precios y ajustes del sistema" />
          <div className="content"><div className="module-card">Configurá Supabase para ver ajustes reales.</div></div>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) redirect('/login')
  const { userEmail, role } = membership

  const { data: clients } = await supabase.from('clients').select('subscriptions(status)')
  const failedCount = (clients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  const { data: pickupPoints } = await supabase
    .from('pickup_points')
    .select('*')
    .eq('active', true)
    .order('name')

  const { data: bankConfig } = await supabase
    .from('bank_config')
    .select('*')
    .limit(1)
    .maybeSingle()

  const { data: businessConfig } = await supabase
    .from('business_config')
    .select('*')
    .limit(1)
    .maybeSingle()

  return (
    <div className="app">
      <Sidebar userEmail={userEmail ?? ''} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Configuración" subtitle="Precios y ajustes del sistema" />
        <ConfiguracionClient
          initialPickupPoints={pickupPoints ?? []}
          initialBankConfig={bankConfig}
          initialBusinessConfig={businessConfig}
          role={role}
          orgSlug={membership.org.slug}
          hasMp={!!membership.org.mp_access_token}
        />
      </div>
    </div>
  )
}

