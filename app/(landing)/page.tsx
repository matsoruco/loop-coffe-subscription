import Link from 'next/link'
import { DashboardPreview } from './DashboardPreview'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://looproasters.com'

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: 'Loop',
      url: BASE_URL,
      logo: `${BASE_URL}/logo1.png`,
      description: 'Plataforma para tostadores de café que automatiza cobros recurrentes, envíos y gestión de clientes de suscripciones.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Loop',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: BASE_URL,
      description: 'Software de suscripciones para tostadores de café: cobros automáticos con MercadoPago, envíos, clientes y reportes en un solo lugar.',
      offers: { '@type': 'Offer', category: 'SaaS' },
      audience: { '@type': 'Audience', audienceType: 'Tostadores de café' },
    },
  ],
}

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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

      <header className="hero">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>Para tostadores de café
          </span>
          <h1>
            Tu tiempo vale más que <span className="dim">una planilla.</span>
          </h1>
          <p className="lede">
            Nosotros nos encargamos de los cobros. Vos enfocate en lo que importa.
          </p>
          <div className="ctas">
            <Link href="/demo" className="btn primary btn-lg">
              Ver cómo funciona <span className="arrow">→</span>
            </Link>
            <a href="#precios" className="btn btn-lg">Ver precios</a>
          </div>
        </div>
      </header>

      <section className="product">
        <div className="wrap">
          <Link href="/demo" aria-label="Abrir demo">
            <div className="product-frame">
              <div className="chrome">
                <div className="dots"><span></span><span></span><span></span></div>
                <div className="url"><span>loop.cafe</span>/dashboard</div>
              </div>
              <DashboardPreview />
            </div>
          </Link>
        </div>
      </section>

      <section className="bullets">
        <div className="wrap">
          <div className="bullets-grid">
            <div className="bullet">
              <span className="lab">01 · Cobros</span>
              <h3>Los cobros se manejan solos.</h3>
              <p>Si un pago falla, te avisamos de inmediato y lo resolvés con un clic. Sin llamadas incómodas, sin seguimiento manual.</p>
            </div>
            <div className="bullet">
              <span className="lab">02 · Envíos</span>
              <h3>Todos los envíos del día, en dos minutos.</h3>
              <p>Generás las guías de una sola vez. Tu cliente sabe dónde está su pedido, y vos podés estar donde importa.</p>
            </div>
            <div className="bullet">
              <span className="lab">03 · Clientes</span>
              <h3>Conocés a cada cliente como si fueran pocos.</h3>
              <p>Preferencias, historial y frecuencia de compra en una sola pantalla. No tenés que recordar nada — Loop lo hace por vos.</p>
            </div>
            <div className="bullet">
              <span className="lab">04 · Suscripciones</span>
              <h3>Tus clientes se suscriben solos.</h3>
              <p>Compartís un link, eligen su café y la frecuencia, y listo. El cobro se repite automático. Vos no intervenís en nada.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="steps-sec">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>¿Cómo arrancamos?
          </span>
          <h2>
            En tres pasos y <span className="amber">ya está.</span>
          </h2>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-num">01 · El contacto</span>
              <h3>Hablemos</h3>
              <p>20 minutos. Sin powerpoint. Te contamos todo y vemos si te sirve.</p>
            </div>
            <div className="step-card">
              <span className="step-num">02 · La migración</span>
              <h3>Lo dejamos listo</h3>
              <p>Armamos tu portal y migramos tus suscriptores desde el Excel. Sin costo. Sin que se corte nada.</p>
            </div>
            <div className="step-card">
              <span className="step-num">03 · El despegue</span>
              <h3>Más café</h3>
              <p>Los cobros corren solos. Los envíos salen en minutos. Y vos volvés a lo que importa.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="precios" className="pricing-sec">
        <div className="wrap">
          <h2>
            Pagás lo que usás. <span className="dim">Sin letra chica.</span>
          </h2>
          <p className="sub">
            <strong className="marker-highlight">Precio de lanzamiento</strong>. Cero comisiones. Cancelás cuando querés.
          </p>

          <div className="price-grid">
            <div className="price-card">
              <div className="head">
                <span className="name">Mini</span>
              </div>
              <div className="price-container">
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">20.000</span>
                  <span className="per">/ mes</span>
                </div>
              </div>
              <ul>
                <li>Hasta 5 suscripciones</li>
                <li>Sin comisión por venta</li>
                <li>Suscripciones automáticas</li>
                <li>Envíos con tracking</li>
                <li>Gestión de clientes</li>
                <li>Soporte prioritario</li>
              </ul>
              <div className="cta">
                <Link href="/contacto?plan=mini" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>

            <div className="price-card featured">
              <div className="head">
                <span className="name">Grow</span>
                <span className="badge-promo featured-badge">Recomendado</span>
              </div>
              <div className="price-container">
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">40.000</span>
                  <span className="per">/ mes</span>
                </div>
              </div>
              <p className="includes">Todo lo de Mini, y además:</p>
              <ul>
                <li>Hasta 50 suscripciones</li>
                <li>Reportes y métricas</li>
                <li>Puntos de retiro configurables</li>
              </ul>
              <div className="cta">
                <Link href="/contacto?plan=grow" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>

            <div className="price-card">
              <div className="head">
                <span className="name">Pro</span>
              </div>
              <div className="price-container">
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">60.000</span>
                  <span className="per">/ mes</span>
                </div>
              </div>
              <p className="includes">Todo lo de Grow, y además:</p>
              <ul>
                <li>Hasta 200 suscripciones</li>
                <li>Acceso anticipado a nuevas funciones</li>
              </ul>
              <div className="cta">
                <Link href="/contacto?plan=pro" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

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
