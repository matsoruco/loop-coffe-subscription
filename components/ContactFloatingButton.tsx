'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

function DynamicFace() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const [isTracking, setIsTracking] = useState(false)
  const buttonRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!buttonRef.current) return

      const rect = buttonRef.current.getBoundingClientRect()
      const buttonCenterX = rect.left + rect.width / 2
      const buttonCenterY = rect.top + rect.height / 2

      const vx = e.clientX - buttonCenterX
      const vy = e.clientY - buttonCenterY
      const dist = Math.sqrt(vx * vx + vy * vy)

      // Start tracking as soon as the mouse is within 800px of the button
      if (dist < 800) {
        setIsTracking(true)
        
        // Calculate angle and translation
        const angle = Math.atan2(vy, vx)
        const maxTranslation = 0.9 // Maximum translation in SVG units (to keep pupils in eyes)
        const clampedDist = Math.min(1, dist / 150) // Scale factor based on distance
        const translation = clampedDist * maxTranslation
        
        setMousePos({
          x: Math.cos(angle) * translation,
          y: Math.sin(angle) * translation
        })

        // Reset sleep timer
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(() => {
          setIsTracking(false)
        }, 2500) // Sleep after 2.5 seconds of no mouse movement
      } else {
        setIsTracking(false)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  // Blink logic: periodically close eyes for 120ms when in tracking mode
  const [isBlinking, setIsBlinking] = useState(false)
  useEffect(() => {
    if (!isTracking) return
    const blinkInterval = setInterval(() => {
      setIsBlinking(true)
      setTimeout(() => setIsBlinking(false), 120)
    }, 4000 + Math.random() * 3000) // Blink every 4-7 seconds

    return () => clearInterval(blinkInterval)
  }, [isTracking])

  const strokeColor = '#2E3DAE'

  return (
    <div 
      ref={buttonRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke={strokeColor} 
        strokeWidth="2.4" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        style={{
          width: '70%',
          height: '70%',
          transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          transform: isHovered ? 'scale(1.12)' : 'none',
        }}
      >
        {/* Mouth */}
        {isHovered ? (
          // A wider, happier open smile when hovered!
          <path 
            d="M7 15 Q 12 21.5 17 15 Q 12 17.5 7 15" 
            fill={strokeColor}
            strokeWidth="1"
          />
        ) : (
          // Classic loop logo smile
          <path d="M7 15.5 Q 12 21 17 15.5" strokeWidth="2.4" fill="none" />
        )}

        {/* Eyes */}
        {isHovered ? (
          // Squinty happy eyes when hovered
          <>
            <path d="M5 11.5 Q 7.5 7.5 10 11.5" strokeWidth="2.4" fill="none" />
            <path d="M14 11.5 Q 16.5 7.5 19 11.5" strokeWidth="2.4" fill="none" />
          </>
        ) : isBlinking ? (
          // Closed lines when blinking
          <>
            <line x1="5" y1="11" x2="10" y2="11" strokeWidth="2.4" />
            <line x1="14" y1="11" x2="19" y2="11" strokeWidth="2.4" />
          </>
        ) : isTracking ? (
          // Open eyes that follow the mouse
          <>
            {/* Left Eye */}
            <circle cx="7.5" cy="11" r="2.4" strokeWidth="1.8" fill="#ffffff" />
            <circle cx={7.5 + mousePos.x} cy={11 + mousePos.y} r="1.2" fill={strokeColor} stroke="none" />
            
            {/* Right Eye */}
            <circle cx="16.5" cy="11" r="2.4" strokeWidth="1.8" fill="#ffffff" />
            <circle cx={16.5 + mousePos.x} cy={11 + mousePos.y} r="1.2" fill={strokeColor} stroke="none" />
          </>
        ) : (
          // Sleepy / Loop logo original eyes
          <>
            <path d="M5 9.5 Q 7.5 13.6 10 9.5" strokeWidth="2.4" fill="none" />
            <path d="M14 9.5 Q 16.5 13.6 19 9.5" strokeWidth="2.4" fill="none" />
          </>
        )}
      </svg>
    </div>
  )
}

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
    <div id="contact-fab" style={{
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
          <span style={{ color: '#2E3DAE' }}>¿Charlamos?</span>
          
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
        <DynamicFace />
        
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
