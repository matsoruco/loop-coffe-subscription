import TopBar from '@/components/TopBar'
import { demoPayments, demoRawSubs, demoRawClients } from '@/lib/demo-data'
import { fmtDate, fmtMoney } from '@/lib/helpers'

export default function DemoPagosPage() {
  const payments = demoPayments.map(p => {
    const sub = demoRawSubs.find(s => s.id === p.subscription_id)
    const client = sub ? demoRawClients.find(c => c.id === sub.client_id) : null
    return { ...p, client: client ?? null }
  })

  return (
    <>
      <TopBar title="Pagos" subtitle="Historial global de cobros y rechazos" />
      <div className="content">
        <div className="module-card">
          {payments.map(p => (
            <div key={p.id} className="module-row">
              <div>
                <strong>{fmtMoney(p.amount)}</strong>
                <div className="module-sub">
                  {fmtDate(p.payment_date ?? '')}
                  {p.client ? ` · ${p.client.name} · ${p.client.email}` : ''}
                </div>
              </div>
              <span className={`badge-pill ${p.status === 'paid' ? 'active' : p.status === 'failed' ? 'failed' : 'pending'}`}>
                {p.status === 'paid' ? 'pagado' : p.status === 'failed' ? 'fallido' : 'pendiente'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
