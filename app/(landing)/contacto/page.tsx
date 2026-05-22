'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function ContactoPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [roastery, setRoastery] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const plan = params.get('plan')
      const isUpgrade = params.get('upgrade') === 'true'
      const isError = params.get('error') === 'true'
      const traceId = params.get('traceId')

      if (isError) {
        setMessage(`¡Hola! Ocurrió un error inesperado al utilizar el sistema (Trace ID: ${traceId || 'no provisto'}). Me gustaría recibir asistencia técnica para resolverlo.`)
      } else if (plan) {
        const planName = plan.charAt(0).toUpperCase() + plan.slice(1)
        if (isUpgrade) {
          setMessage(`¡Hola! Me interesa Loop. Escribo porque me gustaría hacer un upgrade de mi plan actual al plan ${planName}.`)
        } else {
          setMessage(`¡Hola! Me interesa sumarme a Loop con el plan ${planName}.`)
        }
      }
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('¡Ups! Por favor, completá todos los campos obligatorios (nombre, email y mensaje) para que podamos ayudarte.')
      setStatus('error')
      return
    }

    if (message.trim().length < 5) {
      setErrorMessage('¡Contanos un poquito más! Por favor, escribí un mensaje de al menos 5 caracteres para que podamos entender mejor tu consulta.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setErrorMessage('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, roastery, message }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || '¡Ups! Ocurrió un problema inesperado. Por favor, intentá nuevamente en unos momentos.')
      }

      setSubmittedEmail(email)
      setStatus('success')
      setName('')
      setEmail('')
      setRoastery('')
      setMessage('')
    } catch (err: any) {
      setErrorMessage(err.message || '¡Ups! Tuvimos problemas para enviar tu mensaje. Por favor, intentá de nuevo en unos momentos.')
      setStatus('error')
    }
  }

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
                <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
                <path d="M7 15 Q 12 21 17 15" />
              </svg>
            </span>
            <span className="brand-text">loop</span>
          </Link>
          <Link href="/login" className="btn primary">
            Iniciar sesión <span className="arrow">→</span>
          </Link>
        </div>
      </nav>

      <main className="legal-page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 180px)', padding: '40px 20px' }}>
        <div className="wrap" style={{ width: '100%', maxWidth: 540 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <span className="legal-updated" style={{ display: 'inline-block', marginBottom: 12 }}>¿Tenés dudas o querés saber más?</span>
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 500, letterSpacing: '-0.02em', margin: 0, color: 'var(--text)' }}>Contactanos</h1>
            <p style={{ color: 'var(--text-2)', fontSize: 15, marginTop: 8 }}>Escribinos y te responderemos a la brevedad.</p>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '32px 24px',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          }}>
            {status === 'success' ? (
              <div style={{ textAlign: 'center', padding: '24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 'bold',
                  animation: 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                }}>
                  ✓
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 500, color: 'var(--text)', margin: 0 }}>¡Mensaje enviado con éxito!</h3>
                <p style={{ color: 'var(--text-2)', fontSize: 14.5, margin: 0, lineHeight: 1.6, maxWidth: '36ch' }}>
                  Gracias por escribirnos. Recibimos tu consulta y te responderemos a <strong>{submittedEmail}</strong> muy pronto.
                </p>
                <div style={{ marginTop: 12 }}>
                  <Link href="/" className="btn" style={{ background: 'var(--accent)', color: 'var(--bg)', borderColor: 'var(--accent)' }}>
                    Volver al inicio
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {status === 'error' && (
                  <div style={{
                    background: 'rgba(229, 62, 62, 0.12)',
                    border: '1px solid rgba(229, 62, 62, 0.3)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    fontSize: 13.5,
                    color: '#feb2b2',
                    lineHeight: 1.5,
                  }}>
                    {errorMessage}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="name" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-geist-mono), monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Nombre completo <span style={{ color: 'var(--accent-butter)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    disabled={status === 'loading'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '12px 14px',
                      color: 'var(--text)',
                      fontSize: 14.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      transition: 'all 0.2s',
                    }}
                    className="contact-input"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="email" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-geist-mono), monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Correo electrónico <span style={{ color: 'var(--accent-butter)' }}>*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ejemplo@correo.com"
                    disabled={status === 'loading'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '12px 14px',
                      color: 'var(--text)',
                      fontSize: 14.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      transition: 'all 0.2s',
                    }}
                    className="contact-input"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="roastery" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-geist-mono), monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Tostaduría / Negocio <span style={{ fontSize: 11, color: 'var(--text-3)' }}>(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    id="roastery"
                    value={roastery}
                    onChange={(e) => setRoastery(e.target.value)}
                    placeholder="Nombre de tu negocio"
                    disabled={status === 'loading'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '12px 14px',
                      color: 'var(--text)',
                      fontSize: 14.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      transition: 'all 0.2s',
                    }}
                    className="contact-input"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="message" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', fontFamily: 'var(--font-geist-mono), monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Mensaje <span style={{ color: 'var(--accent-butter)' }}>*</span>
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="¿En qué podemos ayudarte? Contanos sobre tu tostaduría..."
                    disabled={status === 'loading'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '12px 14px',
                      color: 'var(--text)',
                      fontSize: 14.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      resize: 'vertical',
                      minHeight: 100,
                      transition: 'all 0.2s',
                    }}
                    className="contact-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="btn primary btn-lg"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 8,
                    height: 48,
                    fontWeight: 600,
                    cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                    position: 'relative'
                  }}
                >
                  {status === 'loading' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="spinner" />
                      <span>Enviando...</span>
                    </div>
                  ) : (
                    <span>Enviar mensaje</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-inner">
            <div>© 2026 Loop</div>
            <div className="legal">
              <Link href="/faq">FAQ</Link>
              <Link href="/terminos">Términos</Link>
              <Link href="/privacidad">Privacidad</Link>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        .contact-input:focus {
          border-color: var(--accent) !important;
          background: rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 0 0 1px var(--accent);
        }
        .spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(46, 61, 174, 0.2);
          border-top: 2.5px solid #2E3DAE;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.85); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </>
  )
}
