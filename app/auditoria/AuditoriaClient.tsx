'use client'

import { useState, useEffect } from 'react'
import { IconRefresh, IconRotateClockwise, IconChevronDown, IconChevronRight } from '@tabler/icons-react'
import { fmtDateTime } from '@/lib/helpers'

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
  'team.member_invited': 'Usuario invitado',
  'team.member_removed': 'Usuario eliminado',
  'team.role_changed': 'Rol cambiado',
  'super_admin.org_status_changed': 'Estado de org cambiado',
  'super_admin.billing_updated': 'Facturación actualizada',
  'super_admin.password_reset': 'Contraseña reseteada',
  'super_admin.impersonation.start': 'Impersonación iniciada',
}

const ACTION_COLOR: Record<string, string> = {
  'client.deleted': 'var(--danger, #e53e3e)',
  'client.restored': 'var(--success)',
  'team.member_removed': 'var(--danger, #e53e3e)',
  'team.member_added': 'var(--success)',
}

const META_KEY_LABELS: Record<string, string> = {
  name: 'Nombre',
  email: 'Email',
  business_name: 'Nombre del negocio',
  fields_updated: 'Campos actualizados',
  new_status: 'Nuevo estado',
  billing_status: 'Estado de facturación',
  paid_until: 'Pagado hasta',
  plan: 'Plan',
  billing_notes: 'Notas',
  target_email: 'Usuario',
  target_role: 'Rol',
  role: 'Rol',
}

const FIELD_VALUE_LABELS: Record<string, string> = {
  mp_access_token: 'Token de acceso MP',
  mp_webhook_secret: 'Secreto webhook MP',
}

function formatMetaValue(key: string, value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(v => FIELD_VALUE_LABELS[String(v)] ?? String(v)).join(', ')
  }
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

function hasMetadata(metadata: Record<string, unknown> | null): boolean {
  if (!metadata) return false
  return Object.values(metadata).some(v => {
    if (Array.isArray(v)) return v.length > 0
    return v !== null && v !== undefined && v !== ''
  })
}

function MetadataRow({ metadata }: { metadata: Record<string, unknown> }) {
  const entries = Object.entries(metadata).filter(([, v]) => {
    if (Array.isArray(v)) return v.length > 0
    return v !== null && v !== undefined && v !== ''
  })

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', padding: '10px 14px 10px 38px' }}>
      {entries.map(([key, value]) => (
        <div key={key} style={{ fontSize: 12 }}>
          <span style={{ color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 500 }}>
            {META_KEY_LABELS[key] ?? key}
          </span>
          <div style={{ color: 'var(--text-1)', marginTop: 2 }}>
            {formatMetaValue(key, value)}
          </div>
        </div>
      ))}
    </div>
  )
}

function actionColor(action: string) {
  return ACTION_COLOR[action] ?? 'var(--text-3)'
}

export default function AuditoriaClient() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [restoring, setRestoring] = useState<string | null>(null)
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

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

  function toggleExpand(id: string) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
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
                {['', 'Fecha', 'Acción', 'Entidad', 'Usuario', ''].map((h, i) => (
                  <th key={i} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(entry => {
                const expandable = hasMetadata(entry.metadata)
                const isExpanded = expanded.has(entry.id)
                return [
                  <tr
                    key={entry.id}
                    style={{
                      borderBottom: isExpanded ? 'none' : '1px solid var(--border)',
                      cursor: expandable ? 'pointer' : undefined,
                      background: isExpanded ? 'var(--surface-2, var(--bg-2))' : undefined,
                    }}
                    onClick={expandable ? () => toggleExpand(entry.id) : undefined}
                  >
                    <td style={{ padding: '10px 10px 10px 14px', width: 20, color: 'var(--text-3)' }}>
                      {expandable && (
                        isExpanded
                          ? <IconChevronDown size={14} />
                          : <IconChevronRight size={14} />
                      )}
                    </td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                      {fmtDateTime(entry.created_at)}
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
                    <td style={{ padding: '10px 14px' }} onClick={e => e.stopPropagation()}>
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
                  </tr>,
                  isExpanded && entry.metadata && (
                    <tr key={`${entry.id}-detail`} style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2, var(--bg-2))' }}>
                      <td colSpan={6} style={{ padding: 0 }}>
                        <MetadataRow metadata={entry.metadata} />
                      </td>
                    </tr>
                  ),
                ]
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
