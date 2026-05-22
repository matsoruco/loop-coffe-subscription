'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function ContactFloatingButton() {
  const pathname = usePathname()
  const [showBubble, setShowBubble] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    // Show the speech bubble after a 3s delay to make it feel dynamic
    const timer = setTimeout(() => {
      if (!isDismissed) {
        setShowBubble(true)
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [isDismissed])

  // Don't render on admin, API routes, or when already on the contact page
  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/api') ||
    pathname === '/contacto'
  ) {
    return null
  }

  const handleDismissBubble = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowBubble(false)
    setIsDismissed(true)
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      pointerEvents: 'none' // Let hover go through container except interactive items
    }}>
      {/* Speech Bubble (Nubecita) */}
      {showBubble && !isDismissed && (
        <Link 
          href="/contacto"
          style={{
            pointerEvents: 'auto',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            background: '#ffffff', // Explicit white background
            color: '#2E3DAE', // Explicit text color
            fontWeight: 600,
            fontSize: 13,
            padding: '8px 14px',
            borderRadius: 18,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16), 0 2px 6px rgba(0, 0, 0, 0.08)',
            position: 'relative',
            whiteSpace: 'nowrap',
            animation: 'slideInBubble 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            border: '1px solid rgba(46, 61, 174, 0.1)',
            cursor: 'pointer',
          }}
          className="contact-bubble-hover"
        >
          <span style={{ color: '#2E3DAE' }}>Contactanos</span>
          
          {/* Close button on bubble */}
          <button
            onClick={handleDismissBubble}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(46, 61, 174, 0.6)',
              fontSize: 14,
              padding: '0 0 0 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              fontWeight: 400,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#2E3DAE'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(46, 61, 174, 0.6)'}
            title="Cerrar"
          >
            ×
          </button>

          {/* Speech bubble tail */}
          <div style={{
            position: 'absolute',
            right: -6,
            top: '50%',
            transform: 'translateY(-50%) rotate(45deg)',
            width: 10,
            height: 10,
            background: '#ffffff', // Explicit white background
            borderRight: '1px solid rgba(46, 61, 174, 0.1)',
            borderTop: '1px solid rgba(46, 61, 174, 0.1)',
          }} />
        </Link>
      )}

      {/* Floating Circular Logo Button */}
      <Link
        href="/contacto"
        style={{
          pointerEvents: 'auto',
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 8px 30px rgba(46, 61, 174, 0.22), 0 2px 8px rgba(0, 0, 0, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2px solid rgba(46, 61, 174, 0.15)',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          cursor: 'pointer',
          position: 'relative',
        }}
        className="contact-fab-hover"
        onMouseEnter={() => {
          if (!isDismissed) setShowBubble(true)
        }}
      >
        <img
          src="/logo2.png"
          alt="Contacto Loop"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          }}
          className="contact-logo-hover"
        />
        
        {/* Subtle pulsing background ring */}
        <div style={{
          position: 'absolute',
          inset: -4,
          borderRadius: '50%',
          border: '2px solid rgba(46, 61, 174, 0.3)',
          opacity: 0,
          animation: 'pulseFab 2s infinite',
          pointerEvents: 'none'
        }} />
      </Link>

      <style>{`
        .contact-bubble-hover {
          color: #2E3DAE !important;
          background: #ffffff !important;
        }
        .contact-bubble-hover span {
          color: #2E3DAE !important;
        }
        .contact-fab-hover:hover {
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 12px 35px rgba(46, 61, 174, 0.32), 0 4px 12px rgba(0, 0, 0, 0.16);
          border-color: rgba(46, 61, 174, 0.4);
        }
        .contact-fab-hover:hover .contact-logo-hover {
          transform: scale(1.08);
        }
        .contact-bubble-hover {
          transition: all 0.2s ease;
        }
        .contact-bubble-hover:hover {
          transform: translateX(-2px);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
        }
        @keyframes slideInBubble {
          from {
            opacity: 0;
            transform: translateX(16px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes pulseFab {
          0% {
            transform: scale(0.95);
            opacity: 0.8;
          }
          100% {
            transform: scale(1.15);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
