'use client'

import { useState } from 'react'
import { IconCheck } from '@tabler/icons-react'
import type { BankConfig } from '@/lib/types'
import Toast from '@/components/Toast'

interface Props {
  initial: BankConfig | null
}

export default function BankConfigClient({ initial }: Props) {
  const [form, setForm] = useState({
    nombre_cuenta: initial?.nombre_cuenta ?? '',
    numero_cuenta: initial?.numero_cuenta ?? '',
    cbu: initial?.cbu ?? '',
    cuit: initial?.cuit ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
    setSaved(false)
  }

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    try {
      const res = await fetch('/api/config/bank', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok || !data.bank) {
        throw new Error(data.error || 'Error al guardar los datos bancarios')
      }
      setSaved(true)
      setToast('Datos bancarios guardados correctamente')
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      console.error('Error al guardar datos bancarios:', err)
      const trace = 'tr-bank-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setSaving(false)
    }
  }

  const canSave = form.nombre_cuenta.trim() && form.numero_cuenta.trim() && form.cbu.trim() && form.cuit.trim()

  const fields = [
    { key: 'nombre_cuenta', label: 'Nombre de la cuenta', placeholder: 'Ej: Mi Negocio SAS' },
    { key: 'numero_cuenta', label: 'Número de cuenta', placeholder: 'Ej: 123-456789/0' },
    { key: 'cbu', label: 'CBU', placeholder: 'Ej: 0000003100012345678901' },
    { key: 'cuit', label: 'CUIL / CUIT', placeholder: 'Ej: 30-71234567-8' },
  ]

  return (
    <div>
      <h2 className="serif" style={{ fontSize: 22, margin: '0 0 4px', letterSpacing: '-0.01em' }}>
        Datos bancarios
      </h2>
      <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 20 }}>
        Estos datos se usan para generar el mensaje de WhatsApp cuando se crea una suscripción por transferencia.
      </p>

      <div className="card card-pad" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {fields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
                {label}
              </label>
              <input
                className="input"
                style={{ width: '100%' }}
                value={form[key as keyof typeof form]}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          {saved && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--success)' }}>
              <IconCheck size={14} /> Guardado
            </span>
          )}
          <button
            className="btn primary"
            onClick={handleSave}
            disabled={saving || !canSave}
          >
            {saving ? 'Guardando…' : 'Guardar datos bancarios'}
          </button>
        </div>
      </div>
      {toast && (
        <Toast
          message={typeof toast === 'string' ? toast : toast.message}
          type={typeof toast === 'string' ? 'success' : toast.type}
          traceId={typeof toast === 'string' ? undefined : toast.traceId}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  )
}
