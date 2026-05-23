'use client'

import { useState, useMemo } from 'react'
import {
  IconSearch,
} from '@tabler/icons-react'
import type { ClientWithSubscription } from '@/lib/types'
import ClienteFilter from '@/components/ClienteFilter'
import ClientCard from '@/components/ClientCard'
import TopBar from '@/components/TopBar'

interface Props {
  clients: ClientWithSubscription[]
  initialStatus: string
  basePath?: string
  newSubscriptionHref?: string
}

const STATUS_FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'active', label: 'Activos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'failed', label: 'Fallidos' },
  { id: 'paused', label: 'Pausados' },
]

export default function ClientsClient({ clients, initialStatus, basePath = '/clients', newSubscriptionHref = '/clients/new' }: Props) {
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [query, setQuery] = useState('')
  const localClients = clients

  const counts = useMemo(() => {
    const all = localClients.flatMap(c => c.subscriptions)
    return {
      active: all.filter(s => s.status === 'active').length,
      pending: all.filter(s => s.status === 'pending').length,
      failed: all.filter(s => s.status === 'failed').length,
      paused: all.filter(s => s.status === 'paused').length,
    }
  }, [localClients])

  const filtered = useMemo(() => {
    return localClients.filter(c => {
      const q = query.toLowerCase()
      const matchQuery = !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.phone ?? '').replace(/[^\d]/g, '').includes(q.replace(/[^\d]/g, ''))
      if (!matchQuery) return false
      if (statusFilter === 'todos') return true
      return c.subscriptions.some(s => s.status === statusFilter)
    })
  }, [localClients, query, statusFilter])

  return (
    <>
      <TopBar
        title="Clientes"
        subtitle={`${localClients.length} suscripciones`}
        newSubscriptionHref={newSubscriptionHref}
        search={(
          <div className="search-wrap">
            <IconSearch size={16} />
            <input
              className="input"
              placeholder="Buscar por nombre, email o teléfono…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        )}
      />

      <div className="content">
        <ClienteFilter
          items={STATUS_FILTERS.map(f => ({
            id: f.id,
            label: f.label,
            count: f.id === 'todos' ? undefined : counts[f.id as keyof typeof counts],
          }))}
          active={statusFilter}
          onChange={setStatusFilter}
        />

        {filtered.length === 0 ? (
          <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
            No hay clientes que coincidan con los filtros.
          </div>
        ) : (
          <div className="clientes-grid">
            {filtered.map(client => (
              <ClientCard key={client.id} client={client} basePath={basePath} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
