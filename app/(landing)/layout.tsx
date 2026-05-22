import type { Metadata } from 'next'
import { Geist, Geist_Mono, Dancing_Script } from 'next/font/google'
import './landing.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const dancingScript = Dancing_Script({ subsets: ['latin'], variable: '--font-script', weight: '700' })

export const metadata: Metadata = {
  title: 'loop · Gestión de suscripciones de café',
  description: 'Administrá tus suscripciones de café sin comisiones por venta. Cobros automáticos, envíos con tracking y fichas de cliente. Para tostadores.',
  openGraph: {
    title: 'loop · Gestión de suscripciones de café',
    description: 'Administrá tus suscripciones de café sin comisiones por venta. Cobros automáticos, envíos con tracking y fichas de cliente.',
    siteName: 'loop',
    type: 'website',
    locale: 'es_AR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'loop · Gestión de suscripciones de café',
    description: 'Administrá tus suscripciones de café sin comisiones por venta. Cobros automáticos, envíos con tracking y fichas de cliente.',
  },
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`landing-root ${geist.variable} ${geistMono.variable} ${dancingScript.variable}`}>
      {children}
    </div>
  )
}
