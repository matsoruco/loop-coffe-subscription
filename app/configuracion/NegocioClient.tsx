'use client'

import { useRef, useState } from 'react'
import { IconCheck, IconPhoto, IconTrash } from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import type { BusinessConfig } from '@/lib/types'
import Toast from '@/components/Toast'

interface Props {
  initial: BusinessConfig | null
}

export default function NegocioClient({ initial }: Props) {
  const [form, setForm] = useState({
    business_name: initial?.business_name ?? '',
    tagline: initial?.tagline ?? '',
    address: initial?.address ?? '',
    phone: initial?.phone ?? '',
    contact_email: initial?.contact_email ?? '',
    website: initial?.website ?? '',
    logo_url: initial?.logo_url ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)


  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
    setSaved(false)
    setError(null)
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setError('El logo debe pesar menos de 2 MB')
      return
    }

    setUploading(true)
    setError(null)

    const ext = file.name.split('.').pop()
    try {
      const supabase = createClient()
      const { data, error: uploadError } = await supabase.storage
        .from('logos')
        .upload(`logo.${ext}`, file, { upsert: true })

      if (uploadError) {
        throw uploadError
      }

      const { data: { publicUrl } } = supabase.storage.from('logos').getPublicUrl(data.path)
      // Append cache-buster so el sidebar muestre el nuevo logo aunque la URL base no cambie
      const urlWithBust = `${publicUrl}?t=${Date.now()}`
      set('logo_url', urlWithBust)
    } catch (err: any) {
      console.error('Error al subir logo:', err)
      const trace = 'tr-logo-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleRemoveLogo() {
    set('logo_url', '')
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSave() {
    if (!form.business_name.trim()) {
      setError('El nombre del negocio es obligatorio')
      return
    }
    if (!form.phone.trim()) {
      setError('El número de teléfono es obligatorio')
      return
    }
    if (!form.contact_email.trim()) {
      setError('El email de contacto es obligatorio')
      return
    }
    if (!/\S+@\S+\.\S+/.test(form.contact_email.trim())) {
      setError('El email de contacto no es válido')
      return
    }
    if (form.website.trim() && !/^https?:\/\/\S+/.test(form.website.trim())) {
      setError('El sitio web debe ser una URL válida (ej: https://ejemplo.com)')
      return
    }

    setSaving(true)
    setError(null)
    setSaved(false)

    try {
      const res = await fetch('/api/config/business', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          business_name: form.business_name.trim(),
          phone: form.phone.trim(),
          contact_email: form.contact_email.trim(),
          tagline: form.tagline.trim() || null,
          address: form.address.trim() || null,
          website: form.website.trim() || null,
          logo_url: form.logo_url || null,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.business) {
        throw new Error(data.error || 'Error al guardar los datos del negocio')
      }

      setSaved(true)
      setToast('Datos del negocio guardados correctamente')
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      console.error('Error al guardar datos de negocio:', err)
      const trace = 'tr-neg-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h2 className="serif" style={{ fontSize: 22, margin: '0 0 4px', letterSpacing: '-0.01em' }}>
        Datos del negocio
      </h2>
      <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 20 }}>
        Esta información aparece en el sidebar y puede usarse en comunicaciones con clientes.
      </p>

      {/* Logo */}
      <div className="card card-pad" style={{ maxWidth: 520, marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 12, fontWeight: 500 }}>
          Logo del negocio
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {form.logo_url ? (
            <img
              src={form.logo_url}
              alt="Logo"
              style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-2)', padding: 4 }}
            />
          ) : (
            <div style={{ width: 56, height: 56, borderRadius: 8, border: '1px dashed var(--border)', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)' }}>
              <IconPhoto size={22} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              style={{ display: 'none' }}
              onChange={handleLogoUpload}
            />
            <button
              className="btn"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              style={{ fontSize: 13 }}
            >
              {uploading ? 'Subiendo…' : form.logo_url ? 'Cambiar logo' : 'Subir logo'}
            </button>
            {form.logo_url && (
              <button
                className="btn ghost"
                onClick={handleRemoveLogo}
                style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-3)' }}
              >
                <IconTrash size={13} /> Eliminar logo
              </button>
            )}
            <span style={{ fontSize: 11, color: 'var(--text-3)' }}>PNG, JPG, SVG o WebP · Máx. 2 MB</span>
          </div>
        </div>
      </div>

      {/* Datos del negocio */}
      <div className="card card-pad" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Nombre del negocio <span style={{ color: 'var(--terracotta)' }}>*</span>
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              value={form.business_name}
              onChange={e => set('business_name', e.target.value)}
              placeholder="Ej: Mi Negocio"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Tagline
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              value={form.tagline}
              onChange={e => set('tagline', e.target.value)}
              placeholder="Ej: Café de especialidad por suscripción"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Dirección
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              value={form.address}
              onChange={e => set('address', e.target.value)}
              placeholder="Ej: Av. Corrientes 1234, CABA"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Teléfono <span style={{ color: 'var(--terracotta)' }}>*</span>
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              placeholder="Ej: +54 9 11 1234-5678"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Email de contacto <span style={{ color: 'var(--terracotta)' }}>*</span>
            </label>
            <input
              className="input"
              type="email"
              style={{ width: '100%' }}
              value={form.contact_email}
              onChange={e => set('contact_email', e.target.value)}
              placeholder="Ej: hola@minegocio.com"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Sitio web
            </label>
            <input
              className="input"
              type="url"
              style={{ width: '100%' }}
              value={form.website}
              onChange={e => set('website', e.target.value)}
              placeholder="Ej: https://minegocio.com"
            />
          </div>

        </div>

        {error && (
          <p style={{ fontSize: 12, color: 'var(--danger, #e53e3e)', marginTop: 12 }}>{error}</p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          {saved && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--success)' }}>
              <IconCheck size={14} /> Guardado
            </span>
          )}
          <button
            className="btn primary"
            onClick={handleSave}
            disabled={saving || !form.business_name.trim()}
          >
            {saving ? 'Guardando…' : 'Guardar datos del negocio'}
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
