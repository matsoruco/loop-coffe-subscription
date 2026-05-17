import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import PagosFilters from '@/components/PagosFilters'
import { createClient } from '@/lib/supabase/server'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import { fmtDate, fmtMoney } from '@/lib/helpers'

export const dynamic = 'force-dynamic'

type SearchParams = { q?: string; from?: string; to?: string; status?: string }

export default async function PagosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  if (!hasSupabaseEnv()) {
    return (
      <div className="app">
        <Sidebar userEmail="demo@ejemplo.com" failedCount={0} />
        <div className="main">
          <TopBar title="Pagos" subtitle="Historial global de cobros y rechazos" />
          <div className="content"><div className="module-card">Configurá Supabase para ver pagos reales.</div></div>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { q = '', from = '', to = '', status = '' } = await searchParams

  const [{ data: clients }, { data: rawPayments }] = await Promise.all([
    supabase.from('clients').select('subscriptions(status)'),
    supabase
      .from('payments')
      .select('id, amount, status, payment_date, subscription_id, subscriptions(client_id, clients(id, name, email))')
      .order('payment_date', { ascending: false })
      .limit(200),
  ])

  const failedCount = (clients ?? []).flatMap((c: { subscriptions: { status: string }[] }) => c.subscriptions).filter(s => s.status === 'failed').length
  const clientsCount = (clients ?? []).length

  type Payment = {
    id: string
    amount: number
    status: string
    payment_date: string
    subscription_id: string
    subscriptions: { clients: { id: string; name: string; email: string } | null } | null
  }

  let payments: Payment[] = (rawPayments ?? []) as unknown as Payment[]

  if (q) {
    const lower = q.toLowerCase()
    payments = payments.filter(p => {
      const c = p.subscriptions?.clients
      return c?.name.toLowerCase().includes(lower) || c?.email.toLowerCase().includes(lower)
    })
  }

  if (from) {
    payments = payments.filter(p => p.payment_date >= from)
  }

  if (to) {
    const toEnd = to + 'T23:59:59'
    payments = payments.filter(p => p.payment_date <= toEnd)
  }

  if (status) {
    payments = payments.filter(p => p.status === status)
  }

  return (
    <div className="app">
      <Sidebar userEmail={user.email} failedCount={failedCount} clientsCount={clientsCount} />
      <div className="main">
        <TopBar title="Pagos" subtitle="Historial global de cobros y rechazos" />
        <div className="content">
          <Suspense>
            <PagosFilters />
          </Suspense>
          <div className="module-card">
            {payments.length === 0 ? (
              <div className="module-sub">No hay pagos que coincidan con los filtros.</div>
            ) : (
              payments.map(p => {
                const client = p.subscriptions?.clients
                return (
                  <div key={p.id} className="module-row">
                    <div>
                      <strong>{fmtMoney(p.amount)}</strong>
                      {client ? (
                        <div className="module-sub">{fmtDate(p.payment_date)} · {client.name} · {client.email}</div>
                      ) : (
                        <div className="module-sub">{fmtDate(p.payment_date)} · {p.subscription_id.slice(0, 8)}</div>
                      )}
                    </div>
                    <span className={`badge-pill ${p.status === 'paid' ? 'active' : p.status === 'failed' ? 'failed' : 'pending'}`}>
                      {p.status === 'paid' ? 'pagado' : p.status === 'failed' ? 'fallido' : 'pendiente'}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
