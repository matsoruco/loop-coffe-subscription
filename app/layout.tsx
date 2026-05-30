import type { Metadata } from 'next'
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono, Dancing_Script } from 'next/font/google'
import ContactFloatingButton from '@/components/ContactFloatingButton'
import './globals.css'

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
const serif = Instrument_Serif({ subsets: ['latin'], variable: '--font-serif', weight: '400' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })
const script = Dancing_Script({ subsets: ['latin'], variable: '--font-script', weight: '700' })

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://looproasters.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Loop — suscripciones de café para tostadores',
    template: '%s · Loop',
  },
  description: 'Loop automatiza cobros recurrentes, envíos y clientes de tu suscripción de café. Nosotros nos encargamos de los cobros; vos enfocate en tostar.',
  applicationName: 'Loop',
  alternates: { canonical: '/' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${sans.variable} ${serif.variable} ${mono.variable} ${script.variable}`}>
        {children}
        <ContactFloatingButton />
      </body>
    </html>
  )
}
