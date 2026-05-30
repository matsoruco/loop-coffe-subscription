import type { Metadata } from 'next'
import { Geist, Geist_Mono, Dancing_Script } from 'next/font/google'
import './landing.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const dancingScript = Dancing_Script({ subsets: ['latin'], variable: '--font-script', weight: '700' })

export const metadata: Metadata = {
  title: 'loop — suscripciones de café',
  description: 'Nosotros nos encargamos de los cobros. Vos enfocate en lo que importa. Para tostadores de café con suscripciones.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'loop — suscripciones de café',
    description: 'Nosotros nos encargamos de los cobros. Vos enfocate en lo que importa.',
    siteName: 'loop',
    type: 'website',
    locale: 'es_AR',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'loop — suscripciones de café',
    description: 'Nosotros nos encargamos de los cobros. Vos enfocate en lo que importa.',
  },
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`landing-root ${geist.variable} ${geistMono.variable} ${dancingScript.variable}`}>
      {children}
    </div>
  )
}
