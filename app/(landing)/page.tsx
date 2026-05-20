import Link from 'next/link'

export default function LandingPage() {
  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">M</span>
            <span className="brand-text">Momotostadores</span>
          </Link>
          <Link href="/login" className="btn primary">
            Ver demo <span className="arrow">→</span>
          </Link>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>Para tostadores de café
          </span>
          <h1>
            Gestión de suscripciones de café. <span className="dim">Sin complicaciones.</span>
          </h1>
          <p className="lede">
            Cobros automáticos, seguimiento de envíos, fichas de cliente y reportes — todo en un lugar.
            Diseñado para tostadores que venden en línea y necesitan dejar la planilla.
          </p>
          <div className="ctas">
            <Link href="/login" className="btn primary btn-lg">
              Probar demo <span className="arrow">→</span>
            </Link>
            <a href="#precios" className="btn btn-lg">Ver precios</a>
          </div>
        </div>
      </header>

      <section className="product">
        <div className="wrap">
          <Link href="/login" aria-label="Abrir demo">
            <div className="product-frame">
              <div className="chrome">
                <div className="dots"><span></span><span></span><span></span></div>
                <div className="url"><span>momotostadores.cafe</span>/dashboard</div>
              </div>
              <img className="shot" src="/landing/dashboard.png" alt="Dashboard de Momotostadores" />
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
            Un precio simple. <span className="dim">Sin sorpresas.</span>
          </h2>
          <p className="sub">
            Sin comisiones por transacción. Probás 30 días gratis, después decidís. Cancelás cuando quieras.
          </p>

          <div className="price-card">
            <div className="head">
              <span className="name">Plan Tostador</span>
              <span className="badge">30 días gratis</span>
            </div>
            <div className="price">
              <span className="currency">ARS$</span>
              <span className="amount">X</span>
              <span className="per">/ mes</span>
            </div>
            <ul>
              <li>Suscripciones automáticas</li>
              <li>Envíos con tracking</li>
              <li>Gestión de clientes y reportes</li>
              <li>Puntos de retiro configurables</li>
              <li>Soporte por email</li>
            </ul>
            <div className="cta">
              <Link href="/login" className="btn primary">
                Probar ahora <span className="arrow">→</span>
              </Link>
            </div>
            <div className="foot">Sin tarjeta al inicio · Cancelás cuando quieras</div>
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
            <Link href="/login" className="btn primary btn-lg">
              Abrir demo <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="foot-inner">
            <div>© 2026 Momotostadores</div>
            <div className="legal">
              <a href="#">Términos</a>
              <a href="#">Privacidad</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
