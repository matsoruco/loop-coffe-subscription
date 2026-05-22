import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Preguntas frecuentes — loop',
  description: 'Preguntas y respuestas sobre el funcionamiento, cobros automáticos, integraciones de envío y planes de Loop.',
}

export default function FAQPage() {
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
            <p className="legal-updated">Preguntas y respuestas</p>
            <h1>Preguntas frecuentes</h1>

            <section>
              <h2>¿Qué es Loop y a quién está dirigido?</h2>
              <p>
                Loop es una plataforma de gestión integral diseñada específicamente para tostadores de café de especialidad.
                Te permite automatizar los cobros recurrentes de tus suscripciones de café, organizar y realizar el seguimiento
                (tracking) de tus envíos y mantener las fichas completas de tus clientes unificadas en un solo lugar.
                Está pensado para eliminar la dependencia de planillas manuales de Excel y procesos repetitivos.
              </p>
            </section>

            <section>
              <h2>¿Cobran comisión por cada venta o suscripción?</h2>
              <p>
                <strong>No, nunca.</strong> En Loop creemos que el crecimiento de tu tostaduría debe ser 100% tuyo.
                No cobramos ningún tipo de comisión sobre tus ventas o suscripciones. Solo pagás la suscripción mensual fija
                correspondiente al plan que elijas, independientemente de cuánto factures a través de la plataforma.
              </p>
            </section>

            <section>
              <h2>¿Cómo funcionan los cobros automáticos?</h2>
              <p>
                Nos integramos con las pasarelas de pago más utilizadas de la región (como Mercado Pago) de manera segura y transparente.
                Cuando un cliente se suscribe en tu portal, el sistema realiza los cargos recurrentes de forma automática en cada ciclo.
              </p>
              <p>
                Si un cobro llega a fallar (por ejemplo, por falta de fondos o tarjeta vencida), Loop detecta el problema al instante,
                lo notifica en tu panel de control y te permite enviar un recordatorio o link de pago manual con un solo click.
              </p>
            </section>

            <section>
              <h2>¿Cómo se maneja la logística e integración de envíos?</h2>
              <p>
                Loop centraliza la logística de tus despachos. Podés configurar tanto envíos a domicilio como puntos de retiro
                (takeaway) personalizados. La plataforma te permite generar las guías de despacho, consultar y sincronizar el estado
                del tracking en tiempo real, y mantener a tus suscriptores informados de forma automática sobre el estado de su café.
              </p>
            </section>

            <section>
              <h2>Tengo mis suscriptores actuales en un Excel, ¿los puedo migrar?</h2>
              <p>
                <strong>¡Claro que sí!</strong> Nosotros nos encargamos de todo el proceso de migración de tus clientes y
                suscripciones actuales desde planillas de Excel u otras plataformas. Este servicio es <strong>100% gratuito</strong>,
                está incluido en todos los planes y lo realizamos sin que se interrumpan tus cobros ni el servicio a tus clientes.
              </p>
            </section>

            <section>
              <h2>¿Existe algún contrato de permanencia o costo de cancelación?</h2>
              <p>
                No, para nada. En Loop no hay contratos de permanencia ni letras chicas. Podés cambiar de plan (hacer upgrade o downgrade)
                o dar de baja el servicio cuando lo desees directamente desde tu panel de control, sin cargos de cancelación ni penalidades.
              </p>
            </section>

            <div style={{ marginTop: '72px', paddingTop: '40px', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 500, color: 'var(--text)' }}>
                ¿Tenés alguna otra pregunta?
              </h3>
              <p style={{ margin: 0, color: 'var(--text-2)', fontSize: '15px', lineHeight: 1.6 }}>
                Estamos para ayudarte a potenciar tu tostaduría.{' '}
                <Link href="/contacto" style={{ color: 'var(--text)', textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 500 }}>
                  Escribinos
                </Link>{' '}
                y despejamos cualquier duda que tengas.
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
