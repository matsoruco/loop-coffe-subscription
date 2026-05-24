import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { IconCoffee, IconLogout } from '@tabler/icons-react'

export default async function PendingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: 24,
    }}>
      <div className="card card-pad" style={{ maxWidth: 440, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>
          <IconCoffee size={48} style={{ color: 'var(--terracotta)' }} />
        </div>
        <h1 className="serif" style={{ fontSize: 26, marginBottom: 8 }}>
          Ya lo tenemos
        </h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
          Estamos mirando tu alta para dejarte entrar. Apenas esté listo, te avisamos por mail.
        </p>
        <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 24 }}>
          Lo vamos a avisar a: <strong>{user.email}</strong>
        </p>
        <form action="/api/auth/signout" method="post">
          <button
            className="btn ghost"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            formAction="/api/auth/signout"
          >
            <IconLogout size={15} /> Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  )
}
