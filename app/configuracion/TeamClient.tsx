'use client'

import { useState, useEffect } from 'react'
import { IconPlus, IconTrash, IconKey } from '@tabler/icons-react'
import Toast from '@/components/Toast'

interface Member {
  id: string
  userId: string
  email: string
  role: 'admin' | 'usuario'
  forcePasswordChange: boolean
  createdAt: string
}

export default function TeamClient() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ email: '', role: 'usuario' as 'admin' | 'usuario' })
  const [saving, setSaving] = useState(false)
  const [tempPassword, setTempPassword] = useState<{ email: string; password: string } | null>(null)
  const [toast, setToast] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch('/api/team')
    const { members: data } = await res.json()
    setMembers(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    const getMe = async () => {
      const res = await fetch('/api/me')
      const { userId } = await res.json()
      setCurrentUserId(userId)
    }
    getMe()
    load()
  }, [])

  async function createMember() {
    if (!form.email.trim() || !form.email.includes('@')) { setToast('Email inválido'); return }
    setSaving(true)
    const res = await fetch('/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.ok) {
      setTempPassword({ email: data.email, password: data.tempPassword })
      setShowForm(false)
      setForm({ email: '', role: 'usuario' })
      await load()
    } else {
      setToast(data.error ?? 'Error al crear el usuario')
    }
    setSaving(false)
  }

  async function removeMember(userId: string) {
    if (userId === currentUserId) {
      setToast('No podés eliminar tu propio usuario')
      return
    }
    if (!confirm('¿Eliminar este usuario del equipo?')) return
    const res = await fetch('/api/team', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    const data = await res.json()
    if (!res.ok) {
      setToast(data.error ?? 'Error al eliminar')
      return
    }
    await load()
    setToast('Usuario eliminado')
  }

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 520 }}>
        <p className="section-title" style={{ marginBottom: 4 }}>Equipo</p>
        <p style={{ fontSize: 12.5, color: 'var(--text-3)', marginBottom: 18 }}>
          Usuarios con acceso a este negocio. <strong>Admin</strong> puede ver y modificar todo.
          <strong> Usuario</strong> no puede acceder a configuración ni reportes.
        </p>

        {loading ? (
          <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Cargando…</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {members.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{m.email}</p>
                  {m.forcePasswordChange && (
                    <small style={{ color: 'var(--warning, #d97706)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <IconKey size={11} /> Primer login pendiente
                    </small>
                  )}
                </div>
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '2px 7px',
                  borderRadius: 4,
                  background: m.role === 'admin' ? 'var(--terracotta-soft, #f5ede8)' : 'var(--bg-2)',
                  color: m.role === 'admin' ? 'var(--terracotta)' : 'var(--text-3)',
                }}>
                  {m.role}
                </span>
                <button
                  className="btn ghost"
                  style={{
                    padding: '5px 7px',
                    color: m.userId === currentUserId ? 'var(--text-4)' : 'var(--text-3)',
                    opacity: m.userId === currentUserId ? 0.5 : 1,
                    cursor: m.userId === currentUserId ? 'not-allowed' : 'pointer',
                  }}
                  onClick={() => removeMember(m.userId)}
                  disabled={m.userId === currentUserId}
                  title={m.userId === currentUserId ? 'No podés eliminarte a ti mismo' : 'Eliminar del equipo'}
                >
                  <IconTrash size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {showForm ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 8 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 4, fontWeight: 500 }}>
                Email
              </label>
              <input
                className="input"
                style={{ width: '100%' }}
                type="email"
                placeholder="usuario@ejemplo.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                autoFocus
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 4, fontWeight: 500 }}>
                Rol
              </label>
              <select
                className="select-input"
                style={{ width: '100%', height: 34 }}
                value={form.role}
                onChange={e => setForm(p => ({ ...p, role: e.target.value as 'admin' | 'usuario' }))}
              >
                <option value="usuario">Usuario — acceso operativo</option>
                <option value="admin">Admin — acceso completo</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => setShowForm(false)}>Cancelar</button>
              <button className="btn primary" onClick={createMember} disabled={saving}>
                {saving ? 'Creando…' : 'Crear usuario'}
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn ghost"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
            onClick={() => setShowForm(true)}
          >
            <IconPlus size={14} /> Agregar usuario
          </button>
        )}
      </div>

      {/* Modal contraseña temporal */}
      {tempPassword && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div className="card card-pad" style={{ maxWidth: 400, width: '90%' }}>
            <h3 className="serif" style={{ fontSize: 18, marginBottom: 8 }}>Usuario creado</h3>
            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16 }}>
              Compartile estas credenciales a <strong>{tempPassword.email}</strong>. La contraseña solo se muestra una vez.
            </p>
            <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>Email</div>
              <code style={{ fontSize: 13 }}>{tempPassword.email}</code>
              <div style={{ fontSize: 12, color: 'var(--text-3)', margin: '10px 0 4px' }}>Contraseña temporal</div>
              <code style={{ fontSize: 14, fontWeight: 700, color: 'var(--terracotta)' }}>{tempPassword.password}</code>
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-3)', marginBottom: 16 }}>
              Al iniciar sesión por primera vez se le pedirá que elija una nueva contraseña.
            </p>
            <button className="btn primary" style={{ width: '100%' }} onClick={() => setTempPassword(null)}>
              Entendido, ya lo copié
            </button>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
