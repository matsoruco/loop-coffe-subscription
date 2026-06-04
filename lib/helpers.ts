/**
 * Fallback de precios — solo se usa si la tabla `plan_prices` en Supabase está vacía.
 * En producción estos valores deberían estar en DB (Configuración → Precios).
 * TODO: eliminar este fallback una vez confirmado que plan_prices siempre tiene datos.
 */
export const PRECIOS: Record<string, number> = {
  '250g': 8500,
  '500g': 15000,
  '1kg': 27000,
}

export const MOLIENDAS = ['grano', 'espresso', 'filtro', 'aeropress', 'prensa']

export const MOLIENDA_LABELS: Record<string, string> = {
  grano: 'En grano',
  espresso: 'Espresso',
  filtro: 'Filtro',
  aeropress: 'Aeropress',
  prensa: 'Prensa francesa',
}

export const FRECUENCIAS = ['monthly'] as const
export type Frecuencia = typeof FRECUENCIAS[number]

export const FRECUENCIA_LABELS: Record<string, string> = {
  monthly: 'Mensual',
}

export function fmtMoney(n: number) {
  return '$ ' + n.toLocaleString('es-AR')
}

/** Genera un trace id para correlacionar un error mostrado al usuario con los logs. */
export function makeTraceId(prefix = 'tr', length = 6): string {
  return `${prefix}-${Math.random().toString(36).substring(2, 2 + length).toUpperCase()}`
}

export interface ErrorToast {
  message: string
  type: 'error'
  traceId?: string
}

/**
 * Decide el toast de error a mostrar.
 * - Validación (HTTP 400 con mensaje del server): es accionable, se muestra el
 *   mensaje real (ej. "El CUIT debe tener 11 dígitos") sin código de trace.
 * - Cualquier otra cosa (500, red, error desconocido): genérico + trace id.
 */
export function buildErrorToast(
  tracePrefix: string,
  opts: { status?: number; serverMessage?: string | null } = {}
): ErrorToast {
  const { status, serverMessage } = opts
  if (status === 400 && serverMessage) {
    return { message: serverMessage, type: 'error' }
  }
  return {
    message: 'ops! tuvimos un error, en caso de persistir,',
    type: 'error',
    traceId: makeTraceId(tracePrefix),
  }
}

export const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
const MESES_LARGO = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']

function parseDate(s: string | null | undefined): Date | null {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}

export function fmtDate(s: string | null | undefined): string {
  const d = parseDate(s)
  if (!d) return '—'
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`
}

export function fmtDateLong(s: string | null | undefined): string {
  const d = parseDate(s)
  if (!d) return '—'
  return `${d.getUTCDate()} de ${MESES_LARGO[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function fmtDateFull(s: string | null | undefined): string {
  const d = parseDate(s)
  if (!d) return '—'
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function fmtDateTime(s: string | null | undefined): string {
  const d = parseDate(s)
  if (!d) return '—'
  const h = String(d.getUTCHours()).padStart(2, '0')
  const m = String(d.getUTCMinutes()).padStart(2, '0')
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()} ${h}:${m}`
}

export function initials(name: string): string {
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
}

export function planLabel(weight: string, grind: string, frequency?: string): string {
  const freq = FRECUENCIA_LABELS[frequency ?? 'monthly'] ?? 'Mensual'
  return `${weight} · ${MOLIENDA_LABELS[grind] ?? grind} · ${freq}`
}

export function whatsappUrl(phone: string, text: string): string {
  const clean = phone.replace(/[^\d]/g, '')
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`
}

export function whatsappMsgLink(nombre: string, link: string, weight: string, grind: string, businessName = ''): string {
  const firstName = nombre.split(' ')[0]
  const plan = `${weight} · ${MOLIENDA_LABELS[grind] ?? grind}`
  const de = businessName ? ` de ${businessName}` : ''
  return `¡Hola ${firstName}! 🎉 Tu suscripción ${plan}${de} está lista. Usá este link para confirmar tu primer pago y arrancamos: ${link}`
}

export function whatsappShipmentMsg(nombre: string, plan: string, tracking: string, carrier: string): string {
  const firstName = nombre.split(' ')[0]
  return `¡Hola ${firstName}! ☕ Tu café (${plan}) ya está en camino con ${carrier}. Tracking: ${tracking}. ¡Que lo disfrutes!`
}

export function whatsappPickupShippedMsg(nombre: string, plan: string, pointName: string): string {
  const firstName = nombre.split(' ')[0]
  return `¡Hola ${firstName}! ☕ Tu café (${plan}) ya está en camino hacia *${pointName}*. En breve te avisamos cuando esté listo para retirar.`
}

export function whatsappDeliveredMsg(nombre: string, plan: string): string {
  const firstName = nombre.split(' ')[0]
  return `¡Hola ${firstName}! ✅ Tu café (${plan}) fue entregado en tu domicilio. ¡Que lo disfrutes!`
}

export function whatsappPickupReadyMsg(nombre: string, plan: string, pointName: string, address: string, hours: string | null): string {
  const firstName = nombre.split(' ')[0]
  const horario = hours ? ` · Horario: ${hours}` : ''
  return `¡Hola ${firstName}! ✅ Tu café (${plan}) ya está listo para retirar en *${pointName}* — ${address}${horario}. ¡Que lo disfrutes!`
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setUTCMonth(d.getUTCMonth() + months)
  return d
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}

export function firstOfNextMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    active: 'activo',
    pending: 'pendiente',
    paused: 'pausado',
    failed: 'fallido',
    cancelled: 'cancelado',
  }
  return map[status] ?? status
}

export const PAYMENT_METHODS = ['mercadopago', 'transferencia'] as const
export type PaymentMethodType = typeof PAYMENT_METHODS[number]

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mercadopago: 'MercadoPago',
  transferencia: 'Transferencia',
}

export function whatsappTransferMsg(
  nombre: string,
  plan: string,
  amount: number,
  bankConfig: { nombre_cuenta: string; numero_cuenta: string; cbu: string; cuit: string },
  businessName = ''
): string {
  const firstName = nombre.split(' ')[0]
  const de = businessName ? ` de ${businessName}` : ''
  return `¡Hola ${firstName}! ☕ Tu suscripción *${plan}*${de} está lista.\n\nPara activarla, realizá una transferencia por *${fmtMoney(amount)}* a:\n\n🏦 *${bankConfig.nombre_cuenta}*\nCuenta: ${bankConfig.numero_cuenta}\nCBU: ${bankConfig.cbu}\nCUIT: ${bankConfig.cuit}\n\nUna vez que transfieras, avisanos por acá y arrancamos con tu café. ☕🚀`
}
