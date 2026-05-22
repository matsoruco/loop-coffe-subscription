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

      <section id="precios" className="pricing-sec">
        <div className="wrap">
          <h2>
            Planes simples. <span className="dim">Sin sorpresas.</span>
          </h2>
          <p className="sub">
            Sin comisiones por venta. Sin contrato de permanencia. Cancelás cuando quieras.
          </p>

          <div className="price-grid">
            <div className="price-card">
              <div className="head">
                <span className="name">Mini</span>
              </div>
              <div className="price">
                <span className="currency">ARS$</span>
                <span className="amount">X</span>
                <span className="per">/ mes</span>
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
                <Link href="/signup" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>

            <div className="price-card featured">
              <div className="head">
                <span className="name">Grow</span>
              </div>
              <div className="price">
                <span className="currency">ARS$</span>
                <span className="amount">X</span>
                <span className="per">/ mes</span>
              </div>
              <p className="includes">Todo lo de Mini, y además:</p>
              <ul>
                <li>Hasta 50 suscripciones</li>
                <li>Reportes y métricas</li>
                <li>Puntos de retiro configurables</li>
              </ul>
              <div className="cta">
                <Link href="/signup" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>

            <div className="price-card">
              <div className="head">
                <span className="name">Pro</span>
              </div>
              <div className="price">
                <span className="currency">ARS$</span>
                <span className="amount">X</span>
                <span className="per">/ mes</span>
              </div>
              <p className="includes">Todo lo de Grow, y además:</p>
              <ul>
                <li>Hasta 200 suscripciones</li>
                <li>Acceso anticipado a nuevas funciones</li>
              </ul>
              <div className="cta">
                <Link href="/signup" className="btn primary">
                  Empezar ahora <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="closer">
        <div className="wrap">
          <h2>
            Probá el <span className="amber">demo.</span>
          </h2>
          <p>Es la app real con datos de prueba. Tocá lo que quieras. Sin compromiso.</p>
          <div>
            <Link href="/demo" className="btn primary btn-lg">
              Abrir demo <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="foot-inner">
            <div>© 2026 Loop</div>
            <div className="legal">
              <Link href="/terminos">Términos</Link>
              <Link href="/privacidad">Privacidad</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
