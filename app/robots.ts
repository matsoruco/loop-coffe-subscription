import type { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://looproasters.com'

// Secciones privadas (detrás de auth) — fuera del crawl para enfocar el presupuesto
// en las páginas públicas de marketing y en las páginas públicas de cada tostador.
const PRIVATE_PATHS = [
  '/api/',
  '/admin',
  '/auditoria',
  '/auth',
  '/change-password',
  '/clients',
  '/configuracion',
  '/dashboard',
  '/demo',
  '/envios',
  '/forgot-password',
  '/inventario',
  '/login',
  '/onboarding',
  '/pagos',
  '/pending',
  '/reportes',
  '/reset-password',
  '/signup',
  '/team',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Buscadores + crawlers de IA que citan en respuestas en vivo.
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'OAI-SearchBot',   // ChatGPT Search
          'ChatGPT-User',    // navegación de ChatGPT
          'PerplexityBot',
          'ClaudeBot',       // Claude
          'Claude-Web',
          'Applebot',
        ],
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
      // Resto de bots: mismo criterio.
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
