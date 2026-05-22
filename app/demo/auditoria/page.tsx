import TopBar from '@/components/TopBar'
import { fmtDate } from '@/lib/helpers'

const ENTRIES = [
  { id: '1', action: 'client.created', entity: 'Valentina Ríos', user: 'admin@cafedemo.com', date: '2026-02-21T10:14:00Z' },
  { id: '2', action: 'subscription.created', entity: 'demo-s1', user: 'admin@cafedemo.com', date: '2026-02-21T10:15:00Z' },
  { id: '3', action: 'client.updated', entity: 'Martín Echeverría', user: 'admin@cafedemo.com', date: '2026-03-10T14:22:00Z' },
  { id: '4', action: 'subscription.status_changed', entity: 'demo-s7 → paused', user: 'admin@cafedemo.com', date: '2026-04-01T09:00:00Z' },
  { id: '5', action: 'plan.created', entity: 'Plan 500g Espresso', user: 'admin@cafedemo.com', date: '2026-04-05T11:30:00Z' },
  { id: '6', action: 'config.updated', entity: 'business_config', user: 'admin@cafedemo.com', date: '2026-04-10T16:45:00Z' },
  { id: '7', action: 'team.member_added', entity: 'operario@cafedemo.com', user: 'admin@cafedemo.com', date: '2026-04-15T08:00:00Z' },
]

export default function DemoAuditoriaPage() {
  return (
    <>
      <TopBar title="Auditoría" subtitle="Registro de acciones del equipo" />
      <div className="content">
        <div className="module-card">
          {ENTRIES.map(e => (
            <div key={e.id} className="module-row">
              <div>
                <code style={{ fontSize: 12, color: 'var(--terracotta)' }}>{e.action}</code>
                <div className="module-sub">{e.entity}</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-3)' }}>
                <div>{e.user}</div>
                <div>{fmtDate(e.date)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
