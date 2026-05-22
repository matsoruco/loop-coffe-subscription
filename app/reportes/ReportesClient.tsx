'use client'

import { IconDownload } from '@tabler/icons-react'
import { fmtMoney } from '@/lib/helpers'

const MESES_CORTO = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']

interface Monthly {
  month: string // YYYY-MM
  paid: number
  failed: number
}

interface Payment {
  status: string
  amount: number
  payment_date: string | null
  subscription_id: string
}

interface Props {
  kpis: {
    active: number
    projected: number
    paidTotal: number
    failedCount: number
    mrr: number
    churnRate: number
    activationRate: number
  }
  monthly: Monthly[]
  payments: Payment[]
}

function monthLabel(ym: string) {
  const [, m] = ym.split('-')
  return MESES_CORTO[parseInt(m, 10) - 1] ?? ym
}

function BarChart({ monthly }: { monthly: Monthly[] }) {
  const max = Math.max(...monthly.map(m => m.paid), 1)

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
        {monthly.map(m => (
          <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 10, color: 'var(--text-3)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {m.paid > 0 ? fmtMoney(m.paid) : ''}
            </span>
            <div
              style={{
                width: '100%',
                background: m.paid > 0 ? 'var(--terracotta)' : 'var(--border)',
                borderRadius: '3px 3px 0 0',
                height: `${Math.round((m.paid / max) * 72)}px`,
                minHeight: 2,
                transition: 'height 300ms',
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {monthly.map(m => (
          <div key={m.month} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--text-3)' }}>
            {monthLabel(m.month)}
          </div>
        ))}
      </div>
    </div>
  )
}

function exportCSV(payments: Payment[]) {
  const rows = [
    ['Fecha', 'Monto', 'Estado', 'Suscripción'],
    ...payments.map(p => [
      p.payment_date?.slice(0, 10) ?? '',
      p.amount,
      p.status,
      p.subscription_id,
    ]),
  ]
  const csv = rows.map(r => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pagos_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReportesClient({ kpis, monthly, payments }: Props) {
  return (
    <div className="content">
      {/* KPIs */}
      <div className="module-grid" style={{ marginBottom: 24 }}>
        <div className="module-card">
          <div className="module-sub">MRR</div>
          <div className="module-kpi">{fmtMoney(kpis.mrr)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>ingresos recurrentes del mes</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Suscripciones activas</div>
          <div className="module-kpi">{kpis.active}</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Churn mensual</div>
          <div className="module-kpi" style={{ color: kpis.churnRate > 10 ? 'var(--danger)' : undefined }}>
            {kpis.churnRate}%
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>cancelaciones este mes</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Activación (30d)</div>
          <div className="module-kpi" style={{ color: kpis.activationRate < 50 ? 'var(--warning)' : undefined }}>
            {kpis.activationRate}%
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>creadas que se activaron</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Ingreso proyectado</div>
          <div className="module-kpi">{fmtMoney(kpis.projected)}</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Cobrado acumulado (6m)</div>
          <div className="module-kpi">{fmtMoney(kpis.paidTotal)}</div>
        </div>
        <div className="module-card">
          <div className="module-sub">Pagos fallidos</div>
          <div className="module-kpi" style={{ color: kpis.failedCount > 0 ? 'var(--danger)' : undefined }}>{kpis.failedCount}</div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="card card-pad" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
          <p className="section-title" style={{ margin: 0 }}>Ingresos por mes</p>
          <button
            className="btn ghost btn-sm"
            onClick={() => exportCSV(payments)}
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <IconDownload size={13} />
            Exportar CSV
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-3)', margin: '2px 0 0' }}>Últimos 6 meses · solo pagos confirmados</p>
        <BarChart monthly={monthly} />
      </div>

      {/* Monthly table */}
      <div className="card card-pad">
        <p className="section-title" style={{ marginBottom: 12 }}>Detalle mensual</p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ color: 'var(--text-3)', fontSize: 11.5 }}>
              <th style={{ textAlign: 'left', paddingBottom: 8, fontWeight: 500 }}>Mes</th>
              <th style={{ textAlign: 'right', paddingBottom: 8, fontWeight: 500 }}>Cobrado</th>
              <th style={{ textAlign: 'right', paddingBottom: 8, fontWeight: 500 }}>Fallidos</th>
            </tr>
          </thead>
          <tbody>
            {monthly.slice().reverse().map(m => (
              <tr key={m.month} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '7px 0', textTransform: 'capitalize' }}>{monthLabel(m.month)} {m.month.slice(0, 4)}</td>
                <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{m.paid > 0 ? fmtMoney(m.paid) : '—'}</td>
                <td style={{ textAlign: 'right', color: m.failed > 0 ? 'var(--danger)' : 'var(--text-3)', fontVariantNumeric: 'tabular-nums' }}>{m.failed > 0 ? fmtMoney(m.failed) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
