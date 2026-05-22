'use client'

import { useEffect, useState } from 'react'

// Intercepta fetch mutations en modo demo y muestra un toast en lugar de ejecutarlas.
export default function DemoMutationGuard() {
  const [toast, setToast] = useState(false)

  useEffect(() => {
    const originalFetch = window.fetch

    window.fetch = async (input, init) => {
      const method = (init?.method ?? 'GET').toUpperCase()
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        setToast(true)
        setTimeout(() => setToast(false), 3000)
        // Devolver respuesta fake exitosa para que el UI no rompa
        return new Response(JSON.stringify({ ok: true, demo: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return originalFetch(input, init)
    }

    return () => { window.fetch = originalFetch }
  }, [])

  if (!toast) return null

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'var(--text, #1a1a1a)',
      color: '#fff',
      padding: '10px 20px',
      borderRadius: 8,
      fontSize: 13,
      fontWeight: 500,
      zIndex: 9999,
      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
    }}>
      Modo demo — esta acción está desactivada
    </div>
  )
}
