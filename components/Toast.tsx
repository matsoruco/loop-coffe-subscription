'use client'

import { useEffect } from 'react'
import { IconCheck, IconAlertCircle } from '@tabler/icons-react'
import Link from 'next/link'

interface ToastProps {
  message: string
  type?: 'success' | 'error'
  traceId?: string
  onDone: () => void
}

export default function Toast({ message, type = 'success', traceId, onDone }: ToastProps) {
  useEffect(() => {
    const duration = type === 'error' ? 8000 : 2800
    const t = setTimeout(onDone, duration)
    return () => clearTimeout(t)
  }, [onDone, type])

  if (type === 'error') {
    return (
      <div className="toast toast-error">
        <IconAlertCircle size={18} style={{ flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>
            {message}{' '}
            <Link href={`/contacto?error=true${traceId ? `&traceId=${traceId}` : ''}`} onClick={onDone}>
              contactanos
            </Link>
          </span>
          {traceId && (
            <small style={{ fontSize: 10, opacity: 0.8, fontFamily: 'var(--font-mono), monospace' }}>
              Trace ID: {traceId}
            </small>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="toast">
      <IconCheck size={18} />
      {message}
    </div>
  )
}

