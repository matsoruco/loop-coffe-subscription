import Link from 'next/link'

export default function LandingPage() {
  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">l</span>
            <span className="brand-text">loop</span>
          </Link>
          <Link href="/login" className="btn primary">
            Ver demo <span className="arrow">→</span>
          </Link>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap">
          <span className="eyebrow">
            <span className="dot"></span>Para tostadores
          </span>
          <h1>
            El club de café que <span className="dim">funciona solo.</span>
          </h1>
          <p className="lede">
            Cobros automáticos, envíos con tracking y fichas de cliente — todo en un lugar. Pensado para
            tostadores que ya están vendiendo y necesitan dejar la planilla.
          </p>
          <div className="ctas">
            <Link href="/login" className="btn primary btn-lg">
              Ver el demo <span className="arrow">→</span>
            </Link>
            <a href="#precios" className="btn btn-lg">Precio</a>
          </div>
        </div>
      </header>

      <section className="product">
        <div className="wrap">
          <Link href="/login" aria-label="Abrir demo">
            <div className="product-frame">
              <div className="chrome">
                <div className="dots"><span></span><span></span><span></span></div>
                <div className="url"><span>loop.cafe</span>/dashboard</div>
              </div>
              <img className="shot" src="/landing/dashboard.png" alt="Dashboard de loop" />
            </div>
          </Link>
        </div>
      </section>

      <section className="bullets">
        <div className="wrap">
          <div className="bullets-grid">
            <div className="bullet">
              <span className="lab">01 · Cobros</span>
              <h3>Suscripciones que se cobran solas.</h3>
              <p>Detectamos pagos rechazados al instante y permitimos reenviar el link de reintento con un solo click.</p>
            </div>
            <div className="bullet">
              <span className="lab">02 · Envíos</span>
              <h3>Tracking y pickup points.</h3>
              <p>Generación de guías, seguimiento en vivo y puntos de retiro. Armás el despacho semanal en una mañana.</p>
            </div>
            <div className="bullet">
              <span className="lab">03 · Clientes</span>
              <h3>Ficha con todo.</h3>
              <p>Pagos, envíos, molienda, notas. Lo que necesitás saber del cliente, en una pantalla.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="precios" className="pricing-sec">
        <div className="wrap">
          <h2>
            Un precio. <span className="dim">Sin sorpresas.</span>
          </h2>
          <p className="sub">
            Sin comisiones por transacción, sin contratos. Probás 30 días gratis, después decidís.
          </p>

          <div className="price-card">
            <div className="head">
              <span className="name">Tostador</span>
              <span className="badge">30 días gratis</span>
            </div>
            <div className="price">
              <span className="currency">ARS$</span>
              <span className="amount">x</span>
              <span className="per">/ mes</span>
            </div>
            <ul>
              <li>Cobros automáticos recurrentes</li>
              <li>Envíos con tracking y pickup points</li>
              <li>Clientes, inventario y reportes</li>
              <li>WhatsApp integrado</li>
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
          <p>Es la app real con datos de prueba. Tocá lo que quieras.</p>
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
            <div>© 2026 loop</div>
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
