'use client'

import { useState } from 'react'
import { IconDeviceFloppy, IconCheck } from '@tabler/icons-react'
import Toast from '@/components/Toast'

const WEIGHTS = ['250g', '500g', '1kg']

interface Props {
  initialPrices: Record<string, number>
}

export default function PreciosClient({ initialPrices }: Props) {
  const [prices, setPrices] = useState(initialPrices)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  function setPrice(weight: string, val: string) {
    const n = parseInt(val.replace(/[^\d]/g, ''), 10)
    if (!isNaN(n)) setPrices(prev => ({ ...prev, [weight]: n }))
  }

  async function save() {
    setSaving(true)
    try {
      const res = await fetch('/api/config/prices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prices: WEIGHTS.map(w => ({ weight: w, price: prices[w] })) }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudieron actualizar los precios.')
      }
      setToast('Precios actualizados')
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'No se pudieron actualizar los precios.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <p className="section-title" style={{ marginBottom: 16 }}>Precios de planes</p>
        <p style={{ fontSize: 12.5, color: 'var(--text-3)', marginBottom: 18 }}>
          Al guardar, se actualiza el precio de todas las suscripciones activas y pendientes. El nuevo precio se aplicará en el próximo cobro de cada cliente.
        </p>

        {WEIGHTS.map(w => (
          <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ width: 44, fontWeight: 600, fontSize: 14 }}>{w}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
              <span style={{ color: 'var(--text-2)', fontSize: 13 }}>$</span>
              <input
                className="input"
                style={{ flex: 1 }}
                value={prices[w]?.toLocaleString('es-AR') ?? ''}
                onChange={e => setPrice(w, e.target.value)}
              />
            </div>
          </div>
        ))}

        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn primary" onClick={save} disabled={saving}>
            {saving ? <><IconDeviceFloppy size={15} />Guardando…</> : <><IconCheck size={15} />Guardar precios</>}
          </button>
        </div>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
