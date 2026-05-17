import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import ConfiguracionClient from './ConfiguracionClient'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import { PRECIOS } from '@/lib/helpers'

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
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: clients } = await supabase.from('clients').select('subscriptions(status)')
  const failedCount = (clients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  const { data: dbPrices } = await supabase.from('plan_prices').select('weight, price')
  const pricesMap: Record<string, number> = { ...PRECIOS }
  if (dbPrices && dbPrices.length > 0) {
    for (const row of dbPrices) pricesMap[row.weight] = row.price
  }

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
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Configuración" subtitle="Precios y ajustes del sistema" />
        <ConfiguracionClient
          initialPrices={pricesMap}
          initialPickupPoints={pickupPoints ?? []}
          initialBankConfig={bankConfig}
          initialBusinessConfig={businessConfig}
        />
      </div>
    </div>
  )
}

