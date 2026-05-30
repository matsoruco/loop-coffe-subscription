'use client'

import { IconPlus, IconDeviceFloppy, IconTrash } from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import Toast from '@/components/Toast'
import { useCrudList } from '@/lib/useCrudList'

interface Lote {
  id: string
  nombre: string
  perfil: string
  nivel: string
  stock_kg: number
}

type LoteDraft = Omit<Lote, 'id'>

const BLANK: LoteDraft = { nombre: '', perfil: '', nivel: 'medio', stock_kg: 0 }
const NIVELES = ['claro', 'medio-claro', 'medio', 'medio-oscuro', 'oscuro']

function LoteForm({ value, onChange }: { value: LoteDraft; onChange: (v: LoteDraft) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Origen / nombre</label>
        <input className="input" style={{ width: '100%' }} value={value.nombre} onChange={e => onChange({ ...value, nombre: e.target.value })} placeholder="Colombia Huila" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Perfil sensorial</label>
        <input className="input" style={{ width: '100%' }} value={value.perfil} onChange={e => onChange({ ...value, perfil: e.target.value })} placeholder="Chocolate, caramelo" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Nivel de tostado</label>
        <select className="select-input" style={{ width: '100%', height: 34 }} value={value.nivel} onChange={e => onChange({ ...value, nivel: e.target.value })}>
          {NIVELES.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Stock (kg)</label>
        <input className="input" style={{ width: '100%' }} type="number" min={0} value={value.stock_kg} onChange={e => onChange({ ...value, stock_kg: parseFloat(e.target.value) || 0 })} />
      </div>
    </div>
  )
}

export default function InventarioClient({ lotes: initial }: { lotes: Lote[] }) {
  const {
    items: lotes, adding, addForm, setAddForm, editId, editForm, setEditForm,
    saving, toast, setToast, startAdd, startEdit, cancelAdd, cancelEdit, add, save, remove,
  } = useCrudList<Lote, LoteDraft>(initial, {
    blank: BLANK,
    toDraft: (l) => ({ nombre: l.nombre, perfil: l.perfil, nivel: l.nivel, stock_kg: l.stock_kg }),
    validate: (d) => !!d.nombre.trim(),
    confirmDelete: '¿Eliminar este lote?',
    prepend: true,
    tracePrefix: 'tr-inv',
    messages: { added: 'Lote agregado', updated: 'Lote actualizado', deleted: 'Lote eliminado', error: 'No se pudo guardar el lote' },
    create: async (d) => {
      const supabase = createClient()
      const { data, error } = await supabase.from('roast_batches').insert(d).select().single()
      if (error || !data) throw error ?? new Error('insert failed')
      return data as Lote
    },
    update: async (id, d) => {
      const supabase = createClient()
      const { data, error } = await supabase.from('roast_batches').update(d).eq('id', id).select().single()
      if (error || !data) throw error ?? new Error('update failed')
      return data as Lote
    },
    remove: async (id) => {
      const supabase = createClient()
      const { error } = await supabase.from('roast_batches').delete().eq('id', id)
      if (error) throw error
    },
  })

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <p className="section-title" style={{ margin: 0 }}>Lotes activos</p>
          <button className="btn ghost btn-sm" onClick={startAdd}>
            <IconPlus size={13} />
            Nuevo lote
          </button>
        </div>

        {adding && (
          <div className="card card-pad" style={{ marginBottom: 14, background: 'var(--bg-2)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Nuevo lote</p>
            <LoteForm value={addForm} onChange={setAddForm} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={cancelAdd}>Cancelar</button>
              <button className="btn primary btn-sm" onClick={add} disabled={saving}>
                <IconDeviceFloppy size={13} />
                {saving ? 'Guardando…' : 'Agregar'}
              </button>
            </div>
          </div>
        )}

        {lotes.length === 0 && !adding && (
          <div style={{ textAlign: 'center', color: 'var(--text-3)', padding: '20px 0', fontSize: 13 }}>
            No hay lotes cargados. Agregá el primero.
          </div>
        )}

        {lotes.map(l => (
          <div key={l.id} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
            {editId === l.id ? (
              <>
                <LoteForm value={editForm} onChange={setEditForm} />
                <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                  <button className="btn" onClick={cancelEdit}>Cancelar</button>
                  <button className="btn primary btn-sm" onClick={() => save(l.id)} disabled={saving}>
                    <IconDeviceFloppy size={13} />
                    {saving ? 'Guardando…' : 'Guardar'}
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{l.nombre}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 2 }}>{l.perfil} · {l.nivel}</div>
                </div>
                <span className="tag weight">{l.stock_kg} kg</span>
                <button className="btn ghost btn-sm" onClick={() => startEdit(l)}>Editar</button>
                <button className="btn ghost btn-icon" style={{ width: 26, height: 26, color: 'var(--danger)' }} onClick={() => remove(l.id)}>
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
