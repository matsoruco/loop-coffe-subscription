'use client'

import { useState, useEffect } from 'react'
import { IconPlus, IconTrash, IconMail } from '@tabler/icons-react'
import Toast from '@/components/Toast'

interface Member {
  id: string
  userId: string
  email: string
  role: 'admin' | 'usuario'
  forcePasswordChange: boolean
  createdAt: string
}

interface PendingInvitation {
  id: string
  email: string
  role: 'admin' | 'usuario'
  expires_at: string
  created_at: string
}

export default function TeamClient() {
  const [members, setMembers] = useState<Member[]>([])
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ email: '', role: 'usuario' as 'admin' | 'usuario' })
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch('/api/team')
    const { members: data, pendingInvitations: invites } = await res.json()
    setMembers(data ?? [])
    setPendingInvitations(invites ?? [])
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

  async function inviteMember() {
    if (!form.email.trim() || !form.email.includes('@')) { setToast('Email inválido'); return }
    setSaving(true)
    const res = await fetch('/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.ok) {
      setToast(`Invitación enviada a ${data.email}`)
      setShowForm(false)
      setForm({ email: '', role: 'usuario' })
      await load()
    } else {
      setToast(data.error ?? 'Error al enviar la invitación')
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

  async function cancelInvitation(invitationId: string) {
    if (!confirm('¿Cancelar esta invitación?')) return
    const res = await fetch('/api/team', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invitationId }),
    })
    if (res.ok) {
      await load()
      setToast('Invitación cancelada')
    }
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 16 }}>
            {members.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{m.email}</p>
                </div>
                <span style={{
                  fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                  padding: '2px 7px', borderRadius: 4,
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

            {pendingInvitations.map(inv => (
              <div key={inv.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-3)' }}>{inv.email}</p>
                  <small style={{ color: 'var(--warning, #d97706)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <IconMail size={11} /> Invitación pendiente
                  </small>
                </div>
                <span style={{
                  fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                  padding: '2px 7px', borderRadius: 4,
                  background: inv.role === 'admin' ? 'var(--terracotta-soft, #f5ede8)' : 'var(--bg-2)',
                  color: inv.role === 'admin' ? 'var(--terracotta)' : 'var(--text-3)',
                }}>
                  {inv.role}
                </span>
                <button
                  className="btn ghost"
                  style={{ padding: '5px 7px', color: 'var(--text-3)' }}
                  onClick={() => cancelInvitation(inv.id)}
                  title="Cancelar invitación"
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
              <button className="btn primary" onClick={inviteMember} disabled={saving}>
                {saving ? 'Enviando…' : 'Enviar invitación'}
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn ghost"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
            onClick={() => setShowForm(true)}
          >
            <IconPlus size={14} /> Invitar usuario
          </button>
        )}
      </div>

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
