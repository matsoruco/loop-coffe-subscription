'use client'

import { useEffect, useState } from 'react'
import { IconAlertCircle, IconRotate } from '@tabler/icons-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [traceId, setTraceId] = useState('')

  useEffect(() => {
    console.error('Critical global layout error captured:', error)
    const randomId = 'trg-' + Math.random().toString(36).substring(2, 10).toUpperCase()
    setTraceId(randomId)
  }, [error])

  return (
    <html lang="es">
      <body style={{
        margin: 0,
        minHeight: '100vh',
        background: '#FAF8F2',
        color: '#1A237E',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{
          background: '#FFFFFF',
          border: '1px solid rgba(26, 35, 126, 0.10)',
          borderRadius: '12px',
          padding: '32px 24px',
          maxWidth: '480px',
          width: '100%',
          boxShadow: '0 4px 16px rgba(26, 35, 126, 0.08)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(192, 57, 43, 0.10)',
            color: '#C0392B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(192, 57, 43, 0.15)'
          }}>
            <IconAlertCircle size={28} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0, color: '#1A237E' }}>
              ¡ops! tuvimos un error
            </h2>
            <p style={{ color: '#4A5680', fontSize: '13.5px', margin: 0, lineHeight: 1.5 }}>
              Ocurrió un problema crítico al iniciar la aplicación. En caso de persistir, por favor contactanos para que podamos ayudarte.
            </p>
          </div>

          {traceId && (
            <div style={{
              background: '#F4F1E7',
              border: '1px solid rgba(26, 35, 126, 0.10)',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '11.5px',
              fontFamily: 'monospace',
              color: '#4A5680'
            }}>
              Trace ID: <strong style={{ color: '#1A237E' }}>{traceId}</strong>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
            <button
              onClick={() => reset()}
              style={{
                background: '#2E3DAE',
                color: '#FAF8F2',
                border: 'none',
                borderRadius: '4px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              Intentar de nuevo
            </button>
            <a
              href={`/contacto?error=true&traceId=${traceId}`}
              style={{
                color: '#2E3DAE',
                textDecoration: 'underline',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              Llevar a contacto
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
