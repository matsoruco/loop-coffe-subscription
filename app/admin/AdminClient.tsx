'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient as createBrowserSupabase } from '@/lib/supabase/client'
import {
  IconCheck, IconX, IconRefresh, IconKey, IconCopy, IconLogout,
  IconChartBar, IconBuildingStore, IconShieldCheck, IconUserScan,
  IconCircleDashedCheck, IconAlertTriangle, IconCurrencyDollar, IconUsers,
} from '@tabler/icons-react'

type BillingStatus = 'up_to_date' | 'overdue' | 'free'
type OrgStatus = 'pending' | 'active' | 'suspended'

interface Org {
  id: string
  name: string
  slug: string
  status: OrgStatus
  created_at: string
  billing_status: BillingStatus
  paid_until: string | null
  billing_notes: string | null
  members_count: number
  clients_count: number
  active_subs: number
  failed_subs: number
  mrr: number
  last_payment_at: string | null
  plan?: 'mini' | 'grow' | 'pro'
}

interface OrgMember {
  userId: string
  email: string
  role: 'admin' | 'usuario'
  forcePasswordChange: boolean
  createdAt: string
}

interface OrgStats {
  clients_count: number
  subs_active: number
  subs_paused: number
  subs_pending: number
  subs_failed: number
  subs_cancelled: number
  mrr: number
  last_paid_payment: { date: string; amount: number } | null
  last_failed_payment: { date: string; amount: number } | null
}

interface AuditEntry {
  id: string
  org_id: string | null
  user_email: string | null
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  organizations: { name: string; slug: string } | null
}

type Tab = 'summary' | 'orgs' | 'audit'

const ARS = (n: number) => `$${n.toLocaleString('es-AR')}`
const fDate = (d: string | null) => d ? new Date(d).toLocaleDateString('es-AR') : '—'
const today = () => new Date().toISOString().slice(0, 10)

function billingBadge(o: Org): { label: string; color: string; bg: string } {
  if (o.billing_status === 'free') return { label: 'Gratis', color: 'var(--text-3)', bg: 'var(--bg-2)' }
  const overdueByDate = o.paid_until && o.paid_until < today()
  if (o.billing_status === 'overdue' || overdueByDate) {
    return { label: 'Atrasado', color: '#fff', bg: 'var(--danger, #e53e3e)' }
  }
  return { label: 'Al día', color: '#fff', bg: 'var(--success, #16a34a)' }
}

function planBadge(p: 'mini' | 'grow' | 'pro'): { label: string; color: string; bg: string; border?: string; gradient?: string } {
  if (p === 'mini') return { label: 'Mini', color: '#475569', bg: '#f1f5f9', border: '1px solid #cbd5e1' }
  if (p === 'grow') return { label: 'Grow', color: '#1e3a8a', bg: '#eff6ff', border: '1px solid #bfdbfe' }
  return {
    label: '★ Pro',
    color: '#78350f',
    bg: '#fef3c7',
    border: '1px solid #fde68a',
    gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
  }
}

function isOverdue(o: Org): boolean {
  if (o.billing_status === 'free') return false
  return o.billing_status === 'overdue' || !!(o.paid_until && o.paid_until < today())
}

function statusColor(s: OrgStatus) {
  if (s === 'pending') return 'var(--warning, #d97706)'
  if (s === 'active') return 'var(--success, #16a34a)'
  return 'var(--danger, #e53e3e)'
}
function statusLabel(s: OrgStatus) {
  if (s === 'pending') return 'Pendiente'
  if (s === 'active') return 'Activo'
  return 'Suspendido'
}

export default function AdminClient({ email }: { email: string }) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('orgs')
  const [orgs, setOrgs] = useState<Org[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null)

  async function loadOrgs() {
    setLoading(true)
    const res = await fetch('/api/admin/orgs')
    const { orgs: data } = await res.json()
    setOrgs(data ?? [])
    setLoading(false)
  }

  useEffect(() => { loadOrgs() }, [])

  async function logout() {
    const supabase = createBrowserSupabase()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const pendingCount = orgs.filter(o => o.status === 'pending').length
  const overdueCount = orgs.filter(isOverdue).length
  const selected = selectedOrgId ? orgs.find(o => o.id === selectedOrgId) ?? null : null

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', background: 'var(--bg-1)',
        padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <div style={{ flex: 1 }}>
          <h1 className="serif" style={{ fontSize: 22, margin: 0 }}>Panel de administración</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 12, margin: '2px 0 0' }}>{email}</p>
        </div>

        {pendingCount > 0 && (
          <button
            className="btn ghost"
            style={{ padding: '6px 10px', fontSize: 12, color: 'var(--warning, #d97706)', fontWeight: 600 }}
            onClick={() => { setTab('orgs') }}
          >
            {pendingCount} pendiente{pendingCount !== 1 ? 's' : ''}
          </button>
        )}
        {overdueCount > 0 && (
          <button
            className="btn ghost"
            style={{ padding: '6px 10px', fontSize: 12, color: 'var(--danger, #e53e3e)', fontWeight: 600 }}
            onClick={() => { setTab('orgs') }}
          >
            {overdueCount} atrasado{overdueCount !== 1 ? 's' : ''}
          </button>
        )}

        <button className="btn ghost" style={{ padding: '6px 10px' }} onClick={loadOrgs} title="Recargar">
          <IconRefresh size={15} />
        </button>
        <button className="btn ghost" style={{ padding: '6px 10px', display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={logout}>
          <IconLogout size={14} /> Salir
        </button>
      </header>

      <nav style={{
        borderBottom: '1px solid var(--border)', background: 'var(--bg-1)',
        padding: '0 24px', display: 'flex', gap: 4,
      }}>
        <TabButton active={tab === 'summary'} onClick={() => setTab('summary')} icon={<IconChartBar size={14} />}>Resumen</TabButton>
        <TabButton active={tab === 'orgs'} onClick={() => setTab('orgs')} icon={<IconBuildingStore size={14} />}>Negocios</TabButton>
        <TabButton active={tab === 'audit'} onClick={() => setTab('audit')} icon={<IconShieldCheck size={14} />}>Auditoría</TabButton>
      </nav>

      <main style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
        {loading ? (
          <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Cargando…</p>
        ) : (
          <>
            {tab === 'summary' && <SummaryTab orgs={orgs} />}
            {tab === 'orgs' && <OrgsTab orgs={orgs} onSelect={setSelectedOrgId} />}
            {tab === 'audit' && <AuditTab orgs={orgs} />}
          </>
        )}
      </main>

      {selected && (
        <OrgDetailDrawer
          org={selected}
          onClose={() => setSelectedOrgId(null)}
          onChanged={loadOrgs}
        />
      )}
    </div>
  )
}

function TabButton({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent', border: 0, padding: '12px 14px',
        fontSize: 13, fontWeight: 500, cursor: 'pointer',
        color: active ? 'var(--text)' : 'var(--text-3)',
        borderBottom: active ? '2px solid var(--terracotta)' : '2px solid transparent',
        display: 'inline-flex', alignItems: 'center', gap: 6,
      }}
    >
      {icon}{children}
    </button>
  )
}

/* -------------------- Summary -------------------- */
function SummaryTab({ orgs }: { orgs: Org[] }) {
  const totalOrgs = orgs.length
  const activeOrgs = orgs.filter(o => o.status === 'active').length
  const pendingOrgs = orgs.filter(o => o.status === 'pending').length
  const suspendedOrgs = orgs.filter(o => o.status === 'suspended').length
  const overdueOrgs = orgs.filter(isOverdue).length
  const totalMrr = orgs.filter(o => o.status === 'active').reduce((s, o) => s + o.mrr, 0)
  const totalClients = orgs.reduce((s, o) => s + o.clients_count, 0)
  const totalActiveSubs = orgs.reduce((s, o) => s + o.active_subs, 0)
  const totalFailed = orgs.reduce((s, o) => s + o.failed_subs, 0)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
      <Kpi label="Negocios" value={String(totalOrgs)} hint={`${activeOrgs} activos · ${pendingOrgs} pend.`} icon={<IconBuildingStore size={18} />} />
      <Kpi label="Suspendidos" value={String(suspendedOrgs)} icon={<IconX size={18} />} />
      <Kpi label="Atrasados pago" value={String(overdueOrgs)} danger={overdueOrgs > 0} icon={<IconAlertTriangle size={18} />} />
      <Kpi label="MRR total" value={ARS(totalMrr)} icon={<IconCurrencyDollar size={18} />} />
      <Kpi label="Clientes" value={String(totalClients)} icon={<IconUsers size={18} />} />
      <Kpi label="Subs activas" value={String(totalActiveSubs)} icon={<IconCircleDashedCheck size={18} />} />
      <Kpi label="Subs fallidas" value={String(totalFailed)} danger={totalFailed > 0} icon={<IconAlertTriangle size={18} />} />
    </div>
  )
}

function Kpi({ label, value, hint, danger, icon }: { label: string; value: string; hint?: string; danger?: boolean; icon?: React.ReactNode }) {
  return (
    <div className="card card-pad" style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
        {icon}{label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 600, color: danger ? 'var(--danger, #e53e3e)' : 'var(--text)' }}>{value}</div>
      {hint && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>{hint}</div>}
    </div>
  )
}

/* -------------------- Orgs Tab -------------------- */
function OrgsTab({ orgs, onSelect }: { orgs: Org[]; onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'suspended' | 'overdue'>('all')

  const filtered = orgs.filter(o => {
    if (filter === 'all') return true
    if (filter === 'overdue') return isOverdue(o)
    return o.status === filter
  })

  return (
    <>
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {(['all', 'active', 'pending', 'suspended', 'overdue'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="btn ghost"
            style={{
              padding: '5px 12px', fontSize: 12,
              background: filter === f ? 'var(--bg-2)' : 'transparent',
              borderColor: filter === f ? 'var(--border)' : 'transparent',
            }}
          >
            {f === 'all' ? 'Todos' : f === 'active' ? 'Activos' : f === 'pending' ? 'Pendientes' : f === 'suspended' ? 'Suspendidos' : 'Atrasados'}
            <span style={{ marginLeft: 6, color: 'var(--text-3)', fontSize: 11 }}>
              {f === 'all' ? orgs.length : f === 'overdue' ? orgs.filter(isOverdue).length : orgs.filter(o => o.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No hay negocios para mostrar.</p>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg-2)', textAlign: 'left' }}>
                <Th>Negocio</Th>
                <Th>Estado</Th>
                <Th>Plan</Th>
                <Th>Pago SaaS</Th>
                <Th>Paga hasta</Th>
                <Th right>Usuarios</Th>
                <Th right>Clientes</Th>
                <Th right>Subs act.</Th>
                <Th right>MRR</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => {
                const bb = billingBadge(o)
                const pb = planBadge(o.plan ?? 'grow')
                return (
                  <tr key={o.id} style={{ borderTop: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => onSelect(o.id)}>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ fontWeight: 600 }}>{o.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{o.slug}</div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <Pill color={statusColor(o.status)}>{statusLabel(o.status)}</Pill>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px',
                        background: pb.gradient || pb.bg, color: pb.color, border: pb.border, borderRadius: 4,
                      }}>{pb.label}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px',
                        background: bb.bg, color: bb.color, borderRadius: 4,
                      }}>{bb.label}</span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-3)' }}>{fDate(o.paid_until)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{o.members_count}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{o.clients_count}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{o.active_subs}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{ARS(o.mrr)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-3)', fontSize: 11 }}>Ver →</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function Th({ children, right }: { children?: React.ReactNode; right?: boolean }) {
  return (
    <th style={{
      padding: '10px 12px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em',
      color: 'var(--text-3)', fontWeight: 500, textAlign: right ? 'right' : 'left',
    }}>{children}</th>
  )
}

function Pill({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
      color, padding: '2px 8px', border: `1px solid ${color}`, borderRadius: 4,
    }}>{children}</span>
  )
}

/* -------------------- Org Detail Drawer -------------------- */
function OrgDetailDrawer({ org, onClose, onChanged }: { org: Org; onClose: () => void; onChanged: () => void }) {
  const [members, setMembers] = useState<OrgMember[] | null>(null)
  const [stats, setStats] = useState<OrgStats | null>(null)
  const [acting, setActing] = useState<string | null>(null)
  const [resetLink, setResetLink] = useState<{ email: string; link: string } | null>(null)
  const [impersonateLink, setImpersonateLink] = useState<{ email: string; link: string } | null>(null)

  // Form de billing
  const [billingStatus, setBillingStatus] = useState<BillingStatus>(org.billing_status)
  const [paidUntil, setPaidUntil] = useState<string>(org.paid_until ?? '')
  const [notes, setNotes] = useState<string>(org.billing_notes ?? '')
  const [selectedPlan, setSelectedPlan] = useState<'mini' | 'grow' | 'pro'>(org.plan ?? 'grow')
  const [savingBilling, setSavingBilling] = useState(false)

  useEffect(() => {
    setBillingStatus(org.billing_status)
    setPaidUntil(org.paid_until ?? '')
    setNotes(org.billing_notes ?? '')
    setSelectedPlan(org.plan ?? 'grow')
  }, [org.id, org.billing_status, org.paid_until, org.billing_notes, org.plan])

  useEffect(() => {
    fetch(`/api/admin/orgs/${org.id}/members`).then(r => r.json()).then(d => setMembers(d.members ?? []))
    fetch(`/api/admin/orgs/${org.id}/stats`).then(r => r.json()).then(d => setStats(d.stats ?? null))
  }, [org.id])

  async function updateStatus(status: OrgStatus) {
    setActing('status')
    await fetch('/api/admin/orgs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId: org.id, status }),
    })
    setActing(null)
    onChanged()
  }

  async function saveBilling() {
    setSavingBilling(true)
    await fetch('/api/admin/orgs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orgId: org.id,
        billing_status: billingStatus,
        paid_until: paidUntil || null,
        billing_notes: notes || null,
        plan: selectedPlan,
      }),
    })
    setSavingBilling(false)
    onChanged()
  }

  async function doResetPassword(m: OrgMember) {
    setActing(m.userId)
    const res = await fetch('/api/admin/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: m.userId, orgId: org.id }),
    })
    const data = await res.json()
    if (data.link) setResetLink({ email: m.email, link: data.link })
    setActing(null)
  }

  async function doImpersonate(m: OrgMember) {
    if (!confirm(`Vas a generar un link de acceso completo como ${m.email}. Abrilo en una ventana privada para no perder tu sesión de admin.\n\n¿Continuar?`)) return
    setActing(`imp-${m.userId}`)
    const res = await fetch('/api/admin/impersonate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: m.userId, orgId: org.id }),
    })
    const data = await res.json()
    if (data.link) setImpersonateLink({ email: m.email, link: data.link })
    setActing(null)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 1000 }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: '100%', maxWidth: 720,
          background: 'var(--bg-2)', overflowY: 'auto', boxShadow: '-8px 0 24px rgba(0,0,0,0.15)',
          padding: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <h2 className="serif" style={{ fontSize: 22, margin: 0 }}>{org.name}</h2>
            <p style={{ color: 'var(--text-3)', fontSize: 12, margin: '4px 0 0' }}>
              slug: <code>{org.slug}</code> · registrado {fDate(org.created_at)}
            </p>
          </div>
          <button className="btn ghost" onClick={onClose} style={{ padding: '6px 10px' }}><IconX size={15} /></button>
        </div>

        {/* Stats */}
        <Section title="Salud del negocio">
          {!stats ? (
            <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Cargando…</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
              <MiniStat label="Clientes" value={String(stats.clients_count)} />
              <MiniStat label="Activas" value={String(stats.subs_active)} />
              <MiniStat label="Pausadas" value={String(stats.subs_paused)} />
              <MiniStat label="Pendientes" value={String(stats.subs_pending)} />
              <MiniStat label="Failed" value={String(stats.subs_failed)} danger={stats.subs_failed > 0} />
              <MiniStat label="Canceladas" value={String(stats.subs_cancelled)} />
              <MiniStat label="MRR" value={ARS(stats.mrr)} />
              <MiniStat label="Últ. cobro OK" value={stats.last_paid_payment ? fDate(stats.last_paid_payment.date) : '—'} />
              <MiniStat label="Últ. cobro fallido" value={stats.last_failed_payment ? fDate(stats.last_failed_payment.date) : '—'} danger={!!stats.last_failed_payment} />
            </div>
          )}
        </Section>

        {/* Estado */}
        <Section title="Estado del negocio">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Pill color={statusColor(org.status)}>{statusLabel(org.status)}</Pill>
            {org.status !== 'active' && (
              <button className="btn primary" style={{ padding: '5px 12px', fontSize: 12 }} disabled={acting === 'status'} onClick={() => updateStatus('active')}>
                <IconCheck size={13} /> Aprobar / Reactivar
              </button>
            )}
            {org.status === 'active' && (
              <button className="btn ghost" style={{ padding: '5px 12px', fontSize: 12, color: 'var(--danger, #e53e3e)' }} disabled={acting === 'status'} onClick={() => updateStatus('suspended')}>
                <IconX size={13} /> Suspender
              </button>
            )}
            {org.status === 'suspended' && (
              <button className="btn ghost" style={{ padding: '5px 12px', fontSize: 12 }} disabled={acting === 'status'} onClick={() => updateStatus('pending')}>
                Volver a pendiente
              </button>
            )}
          </div>
        </Section>

        {/* Billing & Plan */}
        <Section title="Plan y Facturación SaaS">
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>Plan Contratado</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['mini', 'grow', 'pro'] as const).map(p => {
                const pb = planBadge(p)
                const isSelected = selectedPlan === p
                return (
                  <label key={p} style={{
                    flex: 1, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px',
                    border: isSelected ? `2px solid ${pb.color}` : '1px solid var(--border)',
                    borderRadius: 8, fontSize: 13, cursor: 'pointer',
                    background: isSelected ? pb.gradient || pb.bg : 'transparent',
                    color: isSelected ? pb.color : 'var(--text)',
                    fontWeight: isSelected ? 600 : 400,
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                  }}>
                    <input
                      type="radio"
                      name="selectedPlan"
                      checked={selectedPlan === p}
                      onChange={() => setSelectedPlan(p)}
                      style={{ margin: 0 }}
                    />
                    <span style={{ flex: 1, textAlign: 'center' }}>{pb.label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>Estado del Pago</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {(['up_to_date', 'overdue', 'free'] as const).map(bs => (
              <label key={bs} style={{
                flex: 1, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px',
                border: `1px solid ${billingStatus === bs ? 'var(--terracotta)' : 'var(--border)'}`,
                borderRadius: 6, fontSize: 12, cursor: 'pointer',
                background: billingStatus === bs ? 'var(--terracotta-soft, #f5ede8)' : 'transparent',
                transition: 'all 0.15s ease',
              }}>
                <input type="radio" name="bs" checked={billingStatus === bs} onChange={() => setBillingStatus(bs)} style={{ margin: 0 }} />
                <span style={{ flex: 1, textAlign: 'center' }}>
                  {bs === 'up_to_date' ? 'Al día' : bs === 'overdue' ? 'Atrasado' : 'Gratis'}
                </span>
              </label>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Paga hasta</label>
              <input type="date" className="input" value={paidUntil} onChange={e => setPaidUntil(e.target.value)} style={{ width: '100%' }} />
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Notas de Facturación</label>
            <textarea className="input" value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ width: '100%', resize: 'vertical' }} placeholder="Detalles del cobro, comprobante, etc." />
          </div>
          <button className="btn primary" style={{ padding: '8px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }} disabled={savingBilling} onClick={saveBilling}>
            {savingBilling ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </Section>

        {/* Usuarios */}
        <Section title="Usuarios del negocio">
          {!members ? (
            <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Cargando…</p>
          ) : members.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Sin usuarios.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {members.map(m => (
                <div key={m.userId} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                  background: 'var(--bg)', borderRadius: 6, border: '1px solid var(--border)',
                }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{m.email}</span>
                    {m.forcePasswordChange && (
                      <small style={{ display: 'block', color: 'var(--warning, #d97706)', fontSize: 11 }}>
                        Contraseña temporal — no inició sesión aún
                      </small>
                    )}
                  </div>
                  <span style={{
                    fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase',
                    padding: '2px 7px', borderRadius: 4,
                    background: m.role === 'admin' ? 'var(--terracotta-soft, #f5ede8)' : 'var(--bg-2)',
                    color: m.role === 'admin' ? 'var(--terracotta)' : 'var(--text-3)',
                  }}>{m.role}</span>
                  <button
                    className="btn ghost"
                    style={{ padding: '4px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}
                    disabled={acting === m.userId}
                    onClick={() => doResetPassword(m)}
                    title="Generar link de restablecimiento"
                  >
                    <IconKey size={13} /> Reset
                  </button>
                  <button
                    className="btn ghost"
                    style={{ padding: '4px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}
                    disabled={acting === `imp-${m.userId}`}
                    onClick={() => doImpersonate(m)}
                    title="Ver como este usuario"
                  >
                    <IconUserScan size={13} /> Ver como
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {resetLink && (
        <LinkModal title="Link de restablecimiento" intro={<>Compartilo a <strong>{resetLink.email}</strong>. Expira en 24 hs.</>} link={resetLink.link} onClose={() => setResetLink(null)} />
      )}
      {impersonateLink && (
        <LinkModal
          title="Link de impersonación"
          warning="Abrilo en una ventana privada para no pisar tu sesión de admin."
          intro={<>Te dará acceso completo como <strong>{impersonateLink.email}</strong>. Quedó registrado en auditoría.</>}
          link={impersonateLink.link}
          onClose={() => setImpersonateLink(null)}
        />
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 24 }}>
      <h3 style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500, marginBottom: 10 }}>{title}</h3>
      {children}
    </section>
  )
}

function MiniStat({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px' }}>
      <div style={{ fontSize: 10, textTransform: 'uppercase', color: 'var(--text-3)', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600, color: danger ? 'var(--danger, #e53e3e)' : 'var(--text)', marginTop: 2 }}>{value}</div>
    </div>
  )
}

function LinkModal({ title, intro, warning, link, onClose }: { title: string; intro: React.ReactNode; warning?: string; link: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }} onClick={onClose}>
      <div className="card card-pad" style={{ maxWidth: 520, width: '90%' }} onClick={e => e.stopPropagation()}>
        <h3 className="serif" style={{ fontSize: 18, marginBottom: 8 }}>{title}</h3>
        {warning && (
          <p style={{ fontSize: 12, color: 'var(--warning, #d97706)', background: 'var(--bg-2)', padding: '8px 10px', borderRadius: 6, marginBottom: 10 }}>
            <IconAlertTriangle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />{warning}
          </p>
        )}
        <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 14 }}>{intro}</p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
          <code style={{ flex: 1, fontSize: 11.5, padding: '8px 10px', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflowX: 'auto', whiteSpace: 'nowrap' }}>{link}</code>
          <button className="btn" style={{ padding: '6px 10px', flexShrink: 0 }} onClick={copy}>
            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          </button>
        </div>
        <button className="btn primary" style={{ width: '100%' }} onClick={onClose}>Cerrar</button>
      </div>
    </div>
  )
}

/* -------------------- Audit Tab -------------------- */
function AuditTab({ orgs }: { orgs: Org[] }) {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [orgFilter, setOrgFilter] = useState<string>('')
  const [actionFilter, setActionFilter] = useState<string>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  async function load() {
    setLoading(true)
    const params = new URLSearchParams()
    if (orgFilter) params.set('org_id', orgFilter)
    if (actionFilter) params.set('action', actionFilter)
    if (from) params.set('from', from)
    if (to) params.set('to', to + 'T23:59:59')
    const res = await fetch(`/api/admin/audit?${params}`)
    const data = await res.json()
    setEntries(data.entries ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [orgFilter, actionFilter, from, to])

  const knownActions = useMemo(() => Array.from(new Set(entries.map(e => e.action))).sort(), [entries])

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginBottom: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Negocio</label>
          <select className="input" value={orgFilter} onChange={e => setOrgFilter(e.target.value)} style={{ width: '100%' }}>
            <option value="">Todos</option>
            {orgs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Acción</label>
          <select className="input" value={actionFilter} onChange={e => setActionFilter(e.target.value)} style={{ width: '100%' }}>
            <option value="">Todas</option>
            {knownActions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Desde</label>
          <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>Hasta</label>
          <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} style={{ width: '100%' }} />
        </div>
      </div>

      {loading ? (
        <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Cargando…</p>
      ) : entries.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Sin eventos.</p>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-2)', textAlign: 'left' }}>
                <Th>Fecha</Th>
                <Th>Acción</Th>
                <Th>Negocio</Th>
                <Th>Por</Th>
                <Th>Entidad</Th>
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '8px 12px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                    {new Date(e.created_at).toLocaleString('es-AR')}
                  </td>
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 11 }}>{e.action}</td>
                  <td style={{ padding: '8px 12px' }}>{e.organizations?.name ?? <span style={{ color: 'var(--text-3)' }}>—</span>}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-3)' }}>{e.user_email ?? '—'}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-3)' }}>
                    {e.entity_type}{e.entity_id ? `:${e.entity_id.slice(0, 8)}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
