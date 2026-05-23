/**
 * Slugs que no puede usar un tostador al registrarse.
 * Corresponden a rutas raíz del app + palabras reservadas de sistema.
 * Actualizar cuando se agregue una nueva ruta en app/.
 */
export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'auditoria',
  'change-password',
  'clients',
  'clientes',
  'configuracion',
  'dashboard',
  'demo',
  'envios',
  'error',
  'favicon',
  'forgot-password',
  'inventario',
  'landing',
  'login',
  'onboarding',
  'pagos',
  'pending',
  'public',
  'reportes',
  'reset-password',
  'robots',
  'signup',
  'sitemap',
  'team',
  '_next',
  '_vercel',
])

/**
 * Sub-paths bloqueados dentro de /[slug]/...
 * Evita conflictos con futuras secciones por negocio.
 */
export const RESERVED_SUBPATHS = new Set([
  'admin',
  'api',
  'webhook',
  'config',
  'settings',
])
