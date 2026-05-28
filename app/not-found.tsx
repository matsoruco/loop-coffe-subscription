import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '404 — Loop',
}

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#2E3DAE',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      color: '#fff',
      padding: '24px',
      textAlign: 'center',
    }}>
      <style>{`#contact-fab { display: none !important; }`}</style>

      {/* Logo */}
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '48px', textDecoration: 'none' }}>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 40,
          height: 40,
          borderRadius: 10,
          background: 'rgba(255,255,255,0.15)',
          color: '#fff',
          flexShrink: 0,
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
            <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
            <path d="M7 15 Q 12 21 17 15" />
          </svg>
        </span>
        <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.04em', color: '#fff' }}>
          loop
        </span>
      </Link>

      {/* 404 */}
      <p style={{
        fontSize: 120,
        fontWeight: 800,
        letterSpacing: '-0.06em',
        lineHeight: 1,
        margin: '0 0 16px',
        color: 'rgba(255,255,255,0.12)',
      }}>
        404
      </p>

      <h1 style={{ fontSize: 24, fontWeight: 600, margin: '0 0 12px', letterSpacing: '-0.02em' }}>
        Página no encontrada
      </h1>
      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', margin: '0 0 40px', maxWidth: 360 }}>
        El enlace que seguiste no existe o ya no está disponible.
      </p>

      <Link href="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: '#fff',
        color: '#2E3DAE',
        borderRadius: 8,
        padding: '11px 22px',
        fontWeight: 600,
        fontSize: 14,
        letterSpacing: '-0.01em',
        textDecoration: 'none',
      }}>
        Volver al inicio →
      </Link>
    </div>
  )
}
