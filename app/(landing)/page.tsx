import Link from 'next/link'
import { DashboardPreview } from './DashboardPreview'

export default function LandingPage() {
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

      <header className="hero">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>Para tostadores de café
          </span>
          <h1>
            Tu tiempo vale más que <span className="dim">una planilla.</span>
          </h1>
          <p className="lede">
            Administrá tus suscripciones. Enfocate en el café.
          </p>
          <div className="ctas">
            <Link href="/demo" className="btn primary btn-lg">
              Probar demo <span className="arrow">→</span>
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
              <span className="lab">01 · Suscripciones</span>
              <h3>Cobros que se hacen solos.</h3>
              <p>Suscripciones automáticas. Detectamos rechazos y permitimos reintentos con un click.</p>
            </div>
            <div className="bullet">
              <span className="lab">02 · Envíos</span>
              <h3>Tracking integrado.</h3>
              <p>Genera guías, consulta seguimiento en tiempo real y administra puntos de retiro. Despacha en la mañana.</p>
            </div>
            <div className="bullet">
              <span className="lab">03 · Clientes</span>
              <h3>Ficha completa del cliente.</h3>
              <p>Pagos, envíos, preferencias de molienda, notas. Todo lo que necesitás saber en una pantalla.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="steps-sec">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>¿Cómo empezamos?
          </span>
          <h2>
            Tu portal listo en <span className="amber">3 pasos.</span>
          </h2>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-num">01 · El contacto</span>
              <h3>Hablemos</h3>
              <p>Agendamos una charla breve para conocer tu negocio.</p>
            </div>
            <div className="step-card">
              <span className="step-num">02 · La migración</span>
              <h3>Configuración</h3>
              <p>Armamos tu portal a medida y migramos todos tus suscriptores actuales desde tus planillas sin costo.</p>
            </div>
            <div className="step-card">
              <span className="step-num">03 · El despegue</span>
              <h3>Más café</h3>
              <p>¡Listo! Tus cobros se automatizan, generás envíos en un click y te enfocás en tostar excelente café.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="precios" className="pricing-sec">
        <div className="wrap">
          <h2>
            Planes simples. <span className="dim">Sin sorpresas.</span>
          </h2>
          <p className="sub">
            Aprovechá un <strong className="marker-highlight">30% OFF por lanzamiento</strong>. Sin comisiones por venta, sin contrato de permanencia.
          </p>

          <div className="price-grid">
            <div className="price-card">
              <div className="head">
                <span className="name">Mini</span>
              </div>
              <div className="price-container">
                <div className="price-old">
                  <span className="currency">ARS$</span>
                  <span className="amount">71.999</span>
                </div>
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">49.999</span>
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
                <div className="price-old">
                  <span className="currency">ARS$</span>
                  <span className="amount">106.999</span>
                </div>
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">74.999</span>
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
                <div className="price-old">
                  <span className="currency">ARS$</span>
                  <span className="amount">169.999</span>
                </div>
                <div className="price">
                  <span className="currency">ARS$</span>
                  <span className="amount">119.999</span>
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
