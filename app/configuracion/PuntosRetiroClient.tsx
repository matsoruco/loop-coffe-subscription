'use client'

import { useState } from 'react'
import { IconPlus, IconDeviceFloppy, IconTrash, IconEdit } from '@tabler/icons-react'
import Toast from '@/components/Toast'
import type { PickupPoint } from '@/lib/types'

const BLANK = { name: '', phone: '', hours: '', address: '' }

function PointForm({
  value,
  onChange,
}: {
  value: typeof BLANK
  onChange: (v: typeof BLANK) => void
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Nombre del comercio *</label>
        <input className="input" style={{ width: '100%' }} value={value.name}
          onChange={e => onChange({ ...value, name: e.target.value })} placeholder="Ej: Café Central" />
      </div>
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Dirección *</label>
        <input className="input" style={{ width: '100%' }} value={value.address}
          onChange={e => onChange({ ...value, address: e.target.value })} placeholder="Av. Colón 123, Córdoba" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Teléfono</label>
        <input className="input" style={{ width: '100%' }} value={value.phone}
          onChange={e => onChange({ ...value, phone: e.target.value })} placeholder="+54 351 555-5555" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Horario</label>
        <input className="input" style={{ width: '100%' }} value={value.hours}
          onChange={e => onChange({ ...value, hours: e.target.value })} placeholder="Lun–Vie 9–18 hs" />
      </div>
    </div>
  )
}

export default function PuntosRetiroClient({ initial }: { initial: PickupPoint[] }) {
  const [points, setPoints] = useState(initial)
  const [adding, setAdding] = useState(false)
  const [addForm, setAddForm] = useState(BLANK)
  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(BLANK)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)

  async function add() {
    if (!addForm.name.trim() || !addForm.address.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/pickup-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      })
      const data = await res.json()
      if (!res.ok || !data.point) {
        throw new Error(data.error || 'Error al guardar el punto de retiro')
      }
      setPoints(prev => [...prev, data.point])
      setAdding(false)
      setAddForm(BLANK)
      setToast('Punto de retiro agregado')
    } catch (err: any) {
      console.error('Error al agregar punto de retiro:', err)
      const trace = 'tr-ppa-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setSaving(false)
    }
  }

  async function save(id: string) {
    setSaving(true)
    try {
      const res = await fetch(`/api/pickup-points/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editForm, active: true }),
      })
      const data = await res.json()
      if (!res.ok || !data.point) {
        throw new Error(data.error || 'Error al actualizar el punto de retiro')
      }
      setPoints(prev => prev.map(p => p.id === id ? data.point : p))
      setEditId(null)
      setToast('Punto de retiro actualizado')
    } catch (err: any) {
      console.error('Error al guardar punto de retiro:', err)
      const trace = 'tr-ppe-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('¿Eliminar este pickup point?')) return
    try {
      const res = await fetch(`/api/pickup-points/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al eliminar el punto de retiro')
      }
      setPoints(prev => prev.filter(p => p.id !== id))
      setToast('Punto de retiro eliminado')
    } catch (err: any) {
      console.error('Error al eliminar punto de retiro:', err)
      const trace = 'tr-ppd-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    }
  }

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <p className="section-title" style={{ margin: 0 }}>Pickup points</p>
          <button className="btn ghost btn-sm" onClick={() => { setAdding(true); setEditId(null); setAddForm(BLANK) }}>
            <IconPlus size={13} />Nuevo pickup point
          </button>
        </div>

        {adding && (
          <div className="card card-pad" style={{ marginBottom: 14, background: 'var(--bg-2)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>Nuevo pickup point</p>
            <PointForm value={addForm} onChange={setAddForm} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setAdding(false)}>Cancelar</button>
              <button className="btn primary btn-sm" onClick={add} disabled={saving || !addForm.name.trim() || !addForm.address.trim()}>
                <IconDeviceFloppy size={13} />{saving ? 'Guardando…' : 'Agregar'}
              </button>
            </div>
          </div>
        )}

        {points.length === 0 && !adding && (
          <p style={{ fontSize: 13, color: 'var(--text-3)', padding: '12px 0' }}>
            No hay pickup points configurados todavía.
          </p>
        )}

        {points.map(pt => (
          <div key={pt.id} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
            {editId === pt.id ? (
              <>
                <PointForm value={editForm} onChange={setEditForm} />
                <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                  <button className="btn" onClick={() => setEditId(null)}>Cancelar</button>
                  <button className="btn primary btn-sm" onClick={() => save(pt.id)} disabled={saving}>
                    <IconDeviceFloppy size={13} />{saving ? 'Guardando…' : 'Guardar'}
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{pt.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>{pt.address}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 1 }}>
                    {pt.phone && <span style={{ marginRight: 8 }}>{pt.phone}</span>}
                    {pt.hours && <span>{pt.hours}</span>}
                  </div>
                </div>
                <button className="btn ghost btn-sm" onClick={() => {
                  setEditId(pt.id)
                  setAdding(false)
                  setEditForm({ name: pt.name, phone: pt.phone ?? '', hours: pt.hours ?? '', address: pt.address })
                }}>
                  <IconEdit size={13} />Editar
                </button>
                <button className="btn ghost btn-icon" style={{ width: 26, height: 26, color: 'var(--danger)' }} onClick={() => remove(pt.id)}>
                  <IconTrash size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {toast && (
        <Toast
          message={typeof toast === 'string' ? toast : toast.message}
          type={typeof toast === 'string' ? 'success' : toast.type}
          traceId={typeof toast === 'string' ? undefined : toast.traceId}
          onDone={() => setToast(null)}
        />
      )}
    </>
  )
}
