'use client'

import { useState } from 'react'
import { makeTraceId } from '@/lib/helpers'

export type CrudToast = string | { message: string; type?: 'success' | 'error'; traceId?: string }

interface UseCrudListOptions<T, Draft> {
  /** Valores iniciales del formulario (alta y edición). */
  blank: Draft
  /** Mapea un item existente al shape del formulario de edición. */
  toDraft: (item: T) => Draft
  create: (draft: Draft) => Promise<T>
  update: (id: string, draft: Draft) => Promise<T>
  remove: (id: string) => Promise<void>
  /** Validación de alta; si devuelve false, no se envía. */
  validate?: (draft: Draft) => boolean
  /** Mensaje de confirmación antes de borrar (window.confirm). */
  confirmDelete?: string
  /** Inserta los nuevos items al principio en vez de al final. */
  prepend?: boolean
  /** Prefijo para los trace ids de error. */
  tracePrefix?: string
  messages?: { added?: string; updated?: string; deleted?: string; error?: string }
}

/**
 * Máquina de estado CRUD compartida (lista + alta + edición + borrado optimista
 * con manejo de error consistente). Agnóstica a la capa de datos: cada pantalla
 * provee `create`/`update`/`remove`. La UI (form/filas) la renderiza el caller.
 */
export function useCrudList<T extends { id: string }, Draft>(
  initial: T[],
  opts: UseCrudListOptions<T, Draft>
) {
  const [items, setItems] = useState<T[]>(initial)
  const [adding, setAdding] = useState(false)
  const [addForm, setAddForm] = useState<Draft>(opts.blank)
  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Draft>(opts.blank)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<CrudToast | null>(null)

  const messages = opts.messages ?? {}
  const errorMsg = messages.error ?? 'ops! tuvimos un error, en caso de persistir,'

  function fail(suffix: string) {
    setToast({ message: errorMsg, type: 'error', traceId: makeTraceId(`${opts.tracePrefix ?? 'tr'}-${suffix}`) })
  }

  function startAdd() { setAdding(true); setEditId(null); setAddForm(opts.blank) }
  function startEdit(item: T) { setEditId(item.id); setAdding(false); setEditForm(opts.toDraft(item)) }
  function cancelAdd() { setAdding(false) }
  function cancelEdit() { setEditId(null) }

  async function add() {
    if (opts.validate && !opts.validate(addForm)) return
    setSaving(true)
    try {
      const created = await opts.create(addForm)
      setItems(prev => opts.prepend ? [created, ...prev] : [...prev, created])
      setAdding(false)
      setAddForm(opts.blank)
      if (messages.added) setToast(messages.added)
    } catch {
      fail('a')
    } finally {
      setSaving(false)
    }
  }

  async function save(id: string) {
    setSaving(true)
    try {
      const updated = await opts.update(id, editForm)
      setItems(prev => prev.map(i => i.id === id ? updated : i))
      setEditId(null)
      if (messages.updated) setToast(messages.updated)
    } catch {
      fail('e')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (opts.confirmDelete && !confirm(opts.confirmDelete)) return
    try {
      await opts.remove(id)
      setItems(prev => prev.filter(i => i.id !== id))
      if (messages.deleted) setToast(messages.deleted)
    } catch {
      fail('d')
    }
  }

  return {
    items, setItems,
    adding, addForm, setAddForm,
    editId, editForm, setEditForm,
    saving, toast, setToast,
    startAdd, startEdit, cancelAdd, cancelEdit,
    add, save, remove,
  }
}
