import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import { createClient } from '@/lib/supabase/server'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import InventarioClient from './InventarioClient'

const DEFAULT_LOTES = [
  { nombre: 'Colombia Huila', perfil: 'Chocolate, caramelo', nivel: 'medio', stock_kg: 18 },
  { nombre: 'Brasil Cerrado', perfil: 'Avellana, cacao', nivel: 'medio-oscuro', stock_kg: 26 },
  { nombre: 'Etiopía Guji', perfil: 'Durazno, jazmín', nivel: 'claro', stock_kg: 9 },
]

export const dynamic = 'force-dynamic'

export default async function InventarioPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main">
          <TopBar title="Inventario" subtitle="Lotes activos de café de especialidad" />
          <div className="content">
            <InventarioClient lotes={DEFAULT_LOTES.map((l, i) => ({ ...l, id: String(i) }))} />
          </div>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: clients }, { data: lotes }] = await Promise.all([
    supabase.from('clients').select('subscriptions(status)'),
    supabase.from('roast_batches').select('*').order('created_at', { ascending: false }),
  ])

  const failedCount = (clients ?? [])
    .flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions)
    .filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  const displayLotes = (lotes && lotes.length > 0)
    ? lotes
    : DEFAULT_LOTES.map((l, i) => ({ ...l, id: `seed-${i}` }))

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Inventario" subtitle="Lotes activos de café de especialidad" />
        <div className="content">
          <InventarioClient lotes={displayLotes} />
        </div>
      </div>
    </div>
  )
}
