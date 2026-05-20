'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

const STATUS_CHIPS = [
  { id: '', label: 'Todos' },
  { id: 'paid', label: 'Pagado' },
  { id: 'pending', label: 'Pendiente' },
  { id: 'failed', label: 'Fallido' },
]

export default function PagosFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const q = searchParams.get('q') ?? ''
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''
  const status = searchParams.get('status') ?? ''

  const push = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v)
        else params.delete(k)
      })
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams],
  )

  return (
    <div className="pagos-filters">
      <div className="search-wrap pagos-search">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
        </svg>
        <input
          className="input"
          type="text"
          placeholder="Buscar cliente..."
          defaultValue={q}
          onChange={e => push({ q: e.target.value })}
        />
      </div>

      <div className="pagos-dates">
        <input
          className="input"
          type="date"
          value={from}
          onChange={e => push({ from: e.target.value })}
        />
        <span className="pagos-dates-sep">→</span>
        <input
          className="input"
          type="date"
          value={to}
          onChange={e => push({ to: e.target.value })}
        />
      </div>

      <div className="filter-chips">
        {STATUS_CHIPS.map(chip => (
          <button
            key={chip.id}
            className={`filter-chip ${status === chip.id ? 'active' : ''}`}
            onClick={() => push({ status: chip.id })}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  )
}
