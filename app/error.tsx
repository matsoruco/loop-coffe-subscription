'use client'

import { useEffect, useState } from 'react'
import { IconAlertCircle, IconRotate, IconChevronRight } from '@tabler/icons-react'
import Link from 'next/link'

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [traceId, setTraceId] = useState('')

  useEffect(() => {
    // Log the error
    console.error('Unhandled runtime error captured:', error)
    
    // Generate a unique trace ID
    const randomId = 'tr-' + Math.random().toString(36).substring(2, 10).toUpperCase()
    setTraceId(randomId)
  }, [error])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: '24px',
      color: 'var(--text)',
      fontFamily: 'var(--font-sans), -apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '32px 24px',
        maxWidth: '480px',
        width: '100%',
        boxShadow: 'var(--shadow-lg)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        animation: 'fadeIn 240ms ease-out'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(192, 57, 43, 0.15)'
        }}>
          <IconAlertCircle size={28} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h2 className="serif" style={{ fontSize: '20px', margin: 0, color: 'var(--text)', letterSpacing: '-0.02em', fontWeight: 600 }}>
            ¡ops! tuvimos un error
          </h2>
          <p style={{ color: 'var(--text-2)', fontSize: '13.5px', margin: 0, lineHeight: 1.5 }}>
            Ocurrió un problema inesperado en el sistema. En caso de persistir, por favor contactanos para que podamos solucionarlo.
          </p>
        </div>

        {traceId && (
          <div style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '11.5px',
            fontFamily: 'var(--font-mono), monospace',
            color: 'var(--text-2)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>Trace ID:</span>
            <strong style={{ color: 'var(--text)' }}>{traceId}</strong>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '8px' }}>
          <button
            onClick={() => reset()}
            className="btn primary btn-block"
            style={{ height: '38px', justifyContent: 'center', fontWeight: 600 }}
          >
            <IconRotate size={16} /> Intentar de nuevo
          </button>
          
          <Link
            href={`/contacto?error=true&traceId=${traceId}`}
            className="btn ghost btn-block"
            style={{ height: '38px', justifyContent: 'center', color: 'var(--text-2)', gap: '4px' }}
          >
            Llevar a contacto <IconChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
