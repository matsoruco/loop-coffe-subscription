import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Las dudas más comunes — loop',
  description: 'Las dudas más comunes sobre cobros, envíos, migración y planes de Loop.',
}

const faqs: { q: string; a: string }[] = [
  {
    q: '¿Para quién es Loop?',
    a: 'Loop es para tostadores que manejan suscripciones de café y están hartos de vivir en Excel. Automatizás los cobros, organizás los envíos y tenés todo lo de tus clientes en un solo lugar. Nada de planillas, nada de procesos manuales.',
  },
  {
    q: '¿Cobran comisión por cada venta o suscripción?',
    a: 'No, nunca. Lo que facturás es tuyo. Solo pagás el plan mensual fijo, sin importar cuánto vendas. Crecer no te cuesta más.',
  },
  {
    q: '¿Cómo funcionan los cobros?',
    a: 'Nos conectamos con Mercado Pago y otras pasarelas. Cuando un cliente se suscribe, los cobros siguientes se hacen solos. Si algo falla, Loop te avisa al toque y podés mandar un link de pago con un click. Sin perseguir a nadie.',
  },
  {
    q: '¿Cómo manejo los envíos?',
    a: 'Configurás envíos a domicilio y puntos de retiro desde el mismo lugar. Generás guías, el cliente ve el tracking en tiempo real y vos no tenés que responder "¿dónde está mi café?" nunca más.',
  },
  {
    q: 'Tengo todo en un Excel. ¿Lo puedo traer?',
    a: 'Sí, y nosotros lo hacemos por vos. Migramos todo desde tu Excel sin costo, sin que se interrumpa ningún cobro y sin que tus clientes noten nada.',
  },
  {
    q: '¿Me puedo ir cuando quiera?',
    a: 'Sí, cuando quieras. Cambiás de plan o cancelás desde tu panel, sin llamar a nadie, sin letra chica, sin cargos raros.',
  },
]

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function FAQPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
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

      <main className="legal-page">
        <div className="wrap">
          <div className="legal-content">
            <p className="legal-updated">Lo que nos suelen preguntar</p>
            <h1>Las dudas más comunes</h1>

            {faqs.map(({ q, a }) => (
              <section key={q}>
                <h2>{q}</h2>
                <p>{a}</p>
              </section>
            ))}

            <div style={{ marginTop: '72px', paddingTop: '40px', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 500, color: 'var(--text)' }}>
                ¿Quedó alguna duda?
              </h3>
              <p style={{ margin: 0, color: 'var(--text-2)', fontSize: '15px', lineHeight: 1.6 }}>
                <Link href="/contacto" style={{ color: 'var(--text)', textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 500 }}>
                  Escribinos
                </Link>{' '}
                Respondemos rápido y sin vueltas.
              </p>
            </div>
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
    </>
  )
}
