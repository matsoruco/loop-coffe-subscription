'use client'

import { useSessionValidation } from '@/lib/hooks/useSessionValidation'

export default function SessionExpiredModal() {
  const showModal = useSessionValidation()

  if (!showModal) return null

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }}>
      <div className="card card-pad" style={{ maxWidth: 400, width: '90%' }}>
        <h3 className="serif" style={{ fontSize: 18, marginBottom: 8, color: 'var(--danger, #e53e3e)' }}>
          Sesión cerrada
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16 }}>
          Tu sesión se cerró. Serás redirigido a login en un momento.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: '2px solid var(--text-4)',
            borderTopColor: 'var(--text-1)',
            animation: 'spin 0.6s linear infinite',
          }} />
          <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Redirigiendo…</span>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  )
}
