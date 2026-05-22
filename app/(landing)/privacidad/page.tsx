import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de privacidad — loop',
  description: 'Política de privacidad y tratamiento de datos personales de la plataforma Loop.',
}

export default function PrivacidadPage() {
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
            <h1>Política de privacidad</h1>

            <section>
              <h2>1. Responsable del tratamiento</h2>
              <p>El responsable del tratamiento de tus datos personales es Loop (looproasters.com). Podés contactarnos en <a href="mailto:hey@looproasters.com">hey@looproasters.com</a> para cualquier consulta relacionada con tu privacidad.</p>
            </section>

            <section>
              <h2>2. Datos que recopilamos</h2>
              <p>Loop recopila los siguientes tipos de datos:</p>
              <ul>
                <li><strong>Datos de registro:</strong> nombre, correo electrónico y datos de la empresa al crear tu cuenta.</li>
                <li><strong>Datos de uso:</strong> información sobre cómo interactuás con la plataforma (accesos, acciones realizadas, configuraciones).</li>
                <li><strong>Datos de clientes gestionados:</strong> la información de los suscriptores finales que vos cargás en la plataforma (nombre, dirección, teléfono, preferencias de café). Esos datos son responsabilidad tuya como usuario del Servicio.</li>
                <li><strong>Datos de pago:</strong> procesamos datos necesarios para gestionar los cobros del plan contratado. No almacenamos datos de tarjetas de crédito directamente.</li>
              </ul>
            </section>

            <section>
              <h2>3. Finalidad del tratamiento</h2>
              <p>Utilizamos tus datos para: proveer y mejorar el Servicio, gestionar tu cuenta y plan de suscripción, enviarte comunicaciones relacionadas con el Servicio (actualizaciones, avisos de facturación, soporte), y cumplir con obligaciones legales.</p>
            </section>

            <section>
              <h2>4. Base legal</h2>
              <p>El tratamiento de tus datos se basa en la ejecución del contrato entre vos y Loop al aceptar estos términos, así como en el interés legítimo de mantener y mejorar el Servicio.</p>
            </section>

            <section>
              <h2>5. Compartición de datos</h2>
              <p>Loop no vende ni cede tus datos personales a terceros con fines comerciales. Podemos compartir datos con proveedores de servicios necesarios para el funcionamiento de la plataforma (como procesadores de pago, servicios de envío o infraestructura en la nube), quienes están obligados a tratarlos de forma confidencial.</p>
            </section>

            <section>
              <h2>6. Retención de datos</h2>
              <p>Conservamos tus datos mientras tu cuenta esté activa o mientras sea necesario para la prestación del Servicio. Ante la cancelación de la cuenta, los datos se eliminan en un plazo razonable, salvo obligación legal de conservarlos.</p>
            </section>

            <section>
              <h2>7. Seguridad</h2>
              <p>Implementamos medidas técnicas y organizativas para proteger tus datos frente a accesos no autorizados, pérdida o alteración. Sin embargo, ningún sistema de transmisión por internet es completamente seguro, por lo que no podemos garantizar una seguridad absoluta.</p>
            </section>

            <section>
              <h2>8. Tus derechos</h2>
              <p>Tenés derecho a acceder, rectificar, eliminar u oponerte al tratamiento de tus datos personales. Para ejercer cualquiera de estos derechos, escribinos a <a href="mailto:hey@looproasters.com">hey@looproasters.com</a>.</p>
            </section>

            <section>
              <h2>9. Cookies</h2>
              <p>Loop puede utilizar cookies y tecnologías similares para mejorar la experiencia de uso de la plataforma. Podés configurar tu navegador para rechazar cookies, aunque esto puede afectar algunas funcionalidades.</p>
            </section>

            <section>
              <h2>10. Cambios en esta política</h2>
              <p>Podemos actualizar esta Política de Privacidad periódicamente. Te informaremos de cualquier cambio significativo por correo electrónico o mediante un aviso en la plataforma.</p>
            </section>

            <section>
              <h2>11. Contacto</h2>
              <p>Para cualquier consulta sobre privacidad y datos personales, escribinos a: <a href="mailto:hey@looproasters.com">hey@looproasters.com</a></p>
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
