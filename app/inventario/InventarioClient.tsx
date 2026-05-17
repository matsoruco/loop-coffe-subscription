'use client'

import { useState } from 'react'
import { IconPlus, IconDeviceFloppy, IconTrash } from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import Toast from '@/components/Toast'

interface Lote {
  id: string
  nombre: string
  perfil: string
  nivel: string
  stock_kg: number
}

const BLANK: Omit<Lote, 'id'> = { nombre: '', perfil: '', nivel: 'medio', stock_kg: 0 }
const NIVELES = ['claro', 'medio-claro', 'medio', 'medio-oscuro', 'oscuro']

export default function InventarioClient({ lotes: initial }: { lotes: Lote[] }) {
  const [lotes, setLotes] = useState(initial)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState(BLANK)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  async function reloadLotes() {
    const supabase = createClient()
    const { data, error } = await supabase.from('roast_batches').select('*').order('created_at', { ascending: false })
    if (error) throw error
    setLotes(data ?? [])
  }

  function startEdit(l: Lote) {
    setEditing(l.id)
    setForm({ nombre: l.nombre, perfil: l.perfil, nivel: l.nivel, stock_kg: l.stock_kg })
  }

  async function saveEdit(id: string) {
    setSaving(true)
    const supabase = createClient()
    setLotes(prev => prev.map(l => l.id === id ? { ...l, ...form } : l))
    const { error } = await supabase.from('roast_batches').update(form).eq('id', id)
    if (error) setToast('No se pudo actualizar el lote')
    await reloadLotes()
    setEditing(null)
    setSaving(false)
    setToast('Lote actualizado')
  }

  async function addLote() {
    if (!form.nombre.trim()) return
    setSaving(true)
    const supabase = createClient()
    const optimistic = { ...form, id: `tmp-${Date.now()}` }
    setLotes(prev => [optimistic as Lote, ...prev])
    const { error } = await supabase.from('roast_batches').insert(form)
    if (error) setToast('No se pudo agregar el lote')
    await reloadLotes()
    setForm(BLANK)
    setAdding(false)
    setSaving(false)
    setToast('Lote agregado')
  }

  async function deleteLote(id: string) {
    if (!confirm('¿Eliminar este lote?')) return
    const supabase = createClient()
    setLotes(prev => prev.filter(l => l.id !== id))
    const { error } = await supabase.from('roast_batches').delete().eq('id', id)
    if (error) setToast('No se pudo eliminar el lote')
    await reloadLotes()
    setToast('Lote eliminado')
  }

  const editForm = (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Origen / nombre</label>
        <input className="input" style={{ width: '100%' }} value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Colombia Huila" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Perfil sensorial</label>
        <input className="input" style={{ width: '100%' }} value={form.perfil} onChange={e => setForm(p => ({ ...p, perfil: e.target.value }))} placeholder="Chocolate, caramelo" />
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Nivel de tostado</label>
        <select className="select-input" style={{ width: '100%', height: 34 }} value={form.nivel} onChange={e => setForm(p => ({ ...p, nivel: e.target.value }))}>
          {NIVELES.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div>
        <label style={{ fontSize: 11.5, color: 'var(--text-3)' }}>Stock (kg)</label>
        <input className="input" style={{ width: '100%' }} type="number" min={0} value={form.stock_kg} onChange={e => setForm(p => ({ ...p, stock_kg: parseFloat(e.target.value) || 0 }))} />
      </div>
    </div>
  )

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <p className="section-title" style={{ margin: 0 }}>Lotes activos</p>
          <button className="btn ghost btn-sm" onClick={() => { setAdding(true); setEditing(null); setForm(BLANK) }}>
            <IconPlus size={13} />
            Nuevo lote
          </button>
        </div>

        {adding && (
          <div className="card card-pad" style={{ marginBottom: 14, background: 'var(--bg-2)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Nuevo lote</p>
            {editForm}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setAdding(false)}>Cancelar</button>
              <button className="btn primary btn-sm" onClick={addLote} disabled={saving}>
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
            {editing === l.id ? (
              <>
                {editForm}
                <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                  <button className="btn" onClick={() => setEditing(null)}>Cancelar</button>
                  <button className="btn primary btn-sm" onClick={() => saveEdit(l.id)} disabled={saving}>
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
                <button className="btn ghost btn-icon" style={{ width: 26, height: 26, color: 'var(--danger)' }} onClick={() => deleteLote(l.id)}>
                  <IconTrash size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
