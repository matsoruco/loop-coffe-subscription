import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Términos y condiciones — loop',
  description: 'Términos y condiciones de uso de la plataforma Loop para tostadores de café.',
}

export default function TerminosPage() {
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

      <main className="legal-page">
        <div className="wrap">
          <div className="legal-content">
            <p className="legal-updated">Última actualización: mayo de 2026</p>
            <h1>Términos y condiciones</h1>

            <section>
              <h2>1. Aceptación de los términos</h2>
              <p>Al acceder y utilizar la plataforma Loop (en adelante, "Loop" o "el Servicio"), disponible en looproasters.com, aceptás estos Términos y Condiciones en su totalidad. Si no estás de acuerdo con alguna de las condiciones aquí establecidas, no debés utilizar el Servicio.</p>
            </section>

            <section>
              <h2>2. Descripción del Servicio</h2>
              <p>Loop es una plataforma de software como servicio (SaaS) diseñada para tostadores de café que permite gestionar suscripciones de clientes, administrar cobros automáticos, organizar envíos con seguimiento y centralizar la información de cada cliente en un único panel de control.</p>
            </section>

            <section>
              <h2>3. Registro y cuenta</h2>
              <p>Para acceder al Servicio es necesario crear una cuenta. Sos responsable de mantener la confidencialidad de tus credenciales de acceso y de todas las actividades que ocurran bajo tu cuenta. Debés notificarnos de inmediato ante cualquier uso no autorizado escribiendo a hey@looproasters.com.</p>
            </section>

            <section>
              <h2>4. Planes y precios</h2>
              <p>Loop ofrece distintos planes de suscripción (Mini, Grow y Pro), con diferentes límites de uso y funcionalidades. Los precios se expresan en pesos argentinos (ARS) y pueden actualizarse con previo aviso. No cobramos comisiones por venta ni exigimos contrato de permanencia. Podés cancelar tu plan en cualquier momento.</p>
            </section>

            <section>
              <h2>5. Pagos</h2>
              <p>Los pagos se realizan de forma mensual y anticipada según el plan contratado. El no pago puede derivar en la suspensión temporal o definitiva del acceso a la plataforma. Loop no se responsabiliza por cobros fallidos derivados de problemas con el método de pago del usuario.</p>
            </section>

            <section>
              <h2>6. Uso aceptable</h2>
              <p>Te comprometés a utilizar Loop únicamente para fines lícitos y de acuerdo con estos términos. Queda prohibido: intentar acceder a sistemas o datos que no te pertenecen, utilizar el Servicio para distribuir contenido ilegal, o intentar interferir con el funcionamiento de la plataforma.</p>
            </section>

            <section>
              <h2>7. Propiedad intelectual</h2>
              <p>Todos los contenidos, diseños, marcas, logotipos y código de la plataforma Loop son propiedad exclusiva de Loop y están protegidos por las leyes de propiedad intelectual aplicables. No se otorga ningún derecho sobre dichos elementos salvo el uso limitado del Servicio.</p>
            </section>

            <section>
              <h2>8. Limitación de responsabilidad</h2>
              <p>Loop no garantiza que el Servicio sea ininterrumpido o libre de errores. En ningún caso Loop será responsable por daños indirectos, incidentales o consecuentes derivados del uso o la imposibilidad de uso del Servicio.</p>
            </section>

            <section>
              <h2>9. Modificaciones</h2>
              <p>Nos reservamos el derecho de modificar estos Términos en cualquier momento. Notificaremos los cambios relevantes por correo electrónico o mediante un aviso en la plataforma. El uso continuado del Servicio tras la publicación de los cambios implica la aceptación de los nuevos términos.</p>
            </section>

            <section>
              <h2>10. Contacto</h2>
              <p>Para consultas sobre estos Términos, escribinos a: <a href="mailto:hey@looproasters.com">hey@looproasters.com</a></p>
            </section>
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
