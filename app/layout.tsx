import type { Metadata } from 'next'
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono, Dancing_Script } from 'next/font/google'
import ContactFloatingButton from '@/components/ContactFloatingButton'
import './globals.css'

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
const serif = Instrument_Serif({ subsets: ['latin'], variable: '--font-serif', weight: '400' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })
const script = Dancing_Script({ subsets: ['latin'], variable: '--font-script', weight: '700' })

export const metadata: Metadata = {
  title: 'Backoffice',
  description: 'Sistema de gestión de suscripciones',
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
