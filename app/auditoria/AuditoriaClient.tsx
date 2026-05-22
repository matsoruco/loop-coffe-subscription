'use client'

import { useState, useEffect } from 'react'
import { IconRefresh, IconRotateClockwise } from '@tabler/icons-react'
import { fmtDateFull } from '@/lib/helpers'

interface AuditEntry {
  id: string
  user_email: string | null
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

const ACTION_LABELS: Record<string, string> = {
  'client.deleted': 'Cliente eliminado',
  'client.restored': 'Cliente restaurado',
  'client.created': 'Cliente creado',
  'client.updated': 'Cliente actualizado',
  'plan.created': 'Plan creado',
  'plan.updated': 'Plan actualizado',
  'plan.deleted': 'Plan eliminado',
  'subscription.created': 'Suscripción creada',
  'subscription.status_changed': 'Estado de suscripción cambiado',
  'config.updated': 'Configuración actualizada',
  'team.member_added': 'Usuario agregado',
  'team.member_removed': 'Usuario eliminado',
  'team.role_changed': 'Rol cambiado',
}

const ACTION_COLOR: Record<string, string> = {
  'client.deleted': 'var(--danger, #e53e3e)',
  'client.restored': 'var(--success)',
  'team.member_removed': 'var(--danger, #e53e3e)',
  'team.member_added': 'var(--success)',
}

function actionColor(action: string) {
  return ACTION_COLOR[action] ?? 'var(--text-3)'
}

export default function AuditoriaClient() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [restoring, setRestoring] = useState<string | null>(null)
  const [filter, setFilter] = useState('')

  async function load() {
    setLoading(true)
    const res = await fetch('/api/audit')
    const { entries: data } = await res.json()
    setEntries(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function restore(entry: AuditEntry) {
    if (!entry.entity_id) return
    setRestoring(entry.id)
    await fetch(`/api/clients/${entry.entity_id}/restore`, { method: 'POST' })
    await load()
    setRestoring(null)
  }

  const filtered = filter
    ? entries.filter(e =>
        e.action.includes(filter) ||
        (e.user_email ?? '').toLowerCase().includes(filter.toLowerCase()) ||
        (e.metadata?.name as string ?? '').toLowerCase().includes(filter.toLowerCase())
      )
    : entries

  return (
    <div className="content">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <input
          className="input"
          style={{ maxWidth: 280 }}
          placeholder="Filtrar por acción, usuario o nombre…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <button className="btn ghost" style={{ padding: '6px 10px' }} onClick={load}>
          <IconRefresh size={15} />
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-3)', fontSize: 14, padding: 20 }}>Cargando…</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: 'var(--text-3)', fontSize: 14, padding: 20 }}>Sin registros.</p>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Fecha', 'Acción', 'Entidad', 'Usuario', ''].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(entry => (
                <tr key={entry.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 14px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                    {fmtDateFull(entry.created_at)}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{ color: actionColor(entry.action), fontWeight: 500 }}>
                      {ACTION_LABELS[entry.action] ?? entry.action}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', color: 'var(--text-2)' }}>
                    {entry.metadata?.name
                      ? <strong>{String(entry.metadata.name)}</strong>
                      : <span style={{ color: 'var(--text-3)' }}>{entry.entity_type} {entry.entity_id?.slice(0, 8)}</span>
                    }
                    {entry.metadata?.email
                      ? <small style={{ display: 'block', color: 'var(--text-3)' }}>{String(entry.metadata.email)}</small>
                      : null
                    }
                  </td>
                  <td style={{ padding: '10px 14px', color: 'var(--text-3)' }}>
                    {entry.user_email ?? '—'}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    {entry.action === 'client.deleted' && entry.entity_id && (
                      <button
                        className="btn ghost"
                        style={{ padding: '4px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        disabled={restoring === entry.id}
                        onClick={() => restore(entry)}
                      >
                        <IconRotateClockwise size={13} />
                        {restoring === entry.id ? 'Restaurando…' : 'Restaurar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
