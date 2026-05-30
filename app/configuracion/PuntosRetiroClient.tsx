'use client'

import { IconPlus, IconDeviceFloppy, IconTrash, IconEdit } from '@tabler/icons-react'
import Toast from '@/components/Toast'
import { useCrudList } from '@/lib/useCrudList'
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
  const {
    items: points, adding, addForm, setAddForm, editId, editForm, setEditForm,
    saving, toast, setToast, startAdd, startEdit, cancelAdd, cancelEdit, add, save, remove,
  } = useCrudList<PickupPoint, typeof BLANK>(initial, {
    blank: BLANK,
    toDraft: (p) => ({ name: p.name, phone: p.phone ?? '', hours: p.hours ?? '', address: p.address }),
    validate: (d) => !!d.name.trim() && !!d.address.trim(),
    confirmDelete: '¿Eliminar este pickup point?',
    tracePrefix: 'tr-pp',
    messages: { added: 'Punto de retiro agregado', updated: 'Punto de retiro actualizado', deleted: 'Punto de retiro eliminado' },
    create: async (d) => {
      const res = await fetch('/api/pickup-points', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.point) throw new Error(data.error || 'Error al guardar el punto de retiro')
      return data.point as PickupPoint
    },
    update: async (id, d) => {
      const res = await fetch(`/api/pickup-points/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, active: true }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.point) throw new Error(data.error || 'Error al actualizar el punto de retiro')
      return data.point as PickupPoint
    },
    remove: async (id) => {
      const res = await fetch(`/api/pickup-points/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al eliminar el punto de retiro')
      }
    },
  })

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <p className="section-title" style={{ margin: 0 }}>Pickup points</p>
          <button className="btn ghost btn-sm" onClick={startAdd}>
            <IconPlus size={13} />Nuevo pickup point
          </button>
        </div>

        {adding && (
          <div className="card card-pad" style={{ marginBottom: 14, background: 'var(--bg-2)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>Nuevo pickup point</p>
            <PointForm value={addForm} onChange={setAddForm} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={cancelAdd}>Cancelar</button>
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
                  <button className="btn" onClick={cancelEdit}>Cancelar</button>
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
                <button className="btn ghost btn-sm" onClick={() => startEdit(pt)}>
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
