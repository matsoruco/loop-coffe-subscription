import { Geist, Geist_Mono } from 'next/font/google'
import './landing.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata = {
  title: 'Momotostadores · Gestión de suscripciones de café',
  description: 'Para tostadores que venden por suscripción. Suscripciones automáticas, envíos con Andreani, fichas de cliente.',
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`landing-root ${geist.variable} ${geistMono.variable}`}>
      {children}
    </div>
  )
}
