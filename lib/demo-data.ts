import type { ClientWithSubscription, SubscriptionWithClient, Payment, Shipment } from '@/lib/types'

const today = new Date()
const d = (offset: number) => {
  const dt = new Date(today)
  dt.setDate(today.getDate() + offset)
  return dt.toISOString()
}
const ym = (monthOffset: number) => {
  const dt = new Date(today)
  dt.setMonth(today.getMonth() + monthOffset)
  return dt.toISOString().slice(0, 7)
}

// ─── Clientes ───────────────────────────────────────────────────────────────

const CLIENTES = [
  { id: 'demo-c1', name: 'Valentina Ríos', email: 'vale@ejemplo.com', phone: '351 555 0101', street: 'Av. Colón 1234', neighborhood: 'Nueva Córdoba', city: 'Córdoba', province: 'Córdoba', postal_code: '5000', delivery_notes: 'Dejar con portero', internal_notes: null, created_at: d(-90) },
  { id: 'demo-c2', name: 'Martín Echeverría', email: 'martin@ejemplo.com', phone: '351 555 0202', street: 'Calle 9 de Julio 88', neighborhood: 'Centro', city: 'Córdoba', province: 'Córdoba', postal_code: '5000', delivery_notes: null, internal_notes: 'Prefiere molienda fina', created_at: d(-60) },
  { id: 'demo-c3', name: 'Lucía Peralta', email: 'lucia@ejemplo.com', phone: '351 555 0303', street: 'Bv. San Juan 456', neighborhood: 'General Paz', city: 'Córdoba', province: 'Córdoba', postal_code: '5000', delivery_notes: null, internal_notes: null, created_at: d(-45) },
  { id: 'demo-c4', name: 'Federico Salinas', email: 'fede@ejemplo.com', phone: '351 555 0404', street: 'Rondeau 210', neighborhood: 'Alberdi', city: 'Córdoba', province: 'Córdoba', postal_code: '5009', delivery_notes: 'Llamar antes', internal_notes: null, created_at: d(-30) },
  { id: 'demo-c5', name: 'Camila Torres', email: 'cami@ejemplo.com', phone: '351 555 0505', street: 'Duarte Quirós 900', neighborhood: 'Centro', city: 'Córdoba', province: 'Córdoba', postal_code: '5000', delivery_notes: null, internal_notes: 'Cliente VIP', created_at: d(-20) },
  { id: 'demo-c6', name: 'Ignacio Molina', email: 'nacho@ejemplo.com', phone: '341 555 0606', street: 'Córdoba 1500', neighborhood: 'Centro', city: 'Rosario', province: 'Santa Fe', postal_code: '2000', delivery_notes: null, internal_notes: null, created_at: d(-15) },
  { id: 'demo-c7', name: 'Sofía Guzmán', email: 'sofi@ejemplo.com', phone: '351 555 0707', street: 'Av. Vélez Sarsfield 200', neighborhood: 'Güemes', city: 'Córdoba', province: 'Córdoba', postal_code: '5000', delivery_notes: null, internal_notes: null, created_at: d(-10) },
  { id: 'demo-c8', name: 'Diego Herrera', email: 'diego@ejemplo.com', phone: '351 555 0808', street: 'Lima 340', neighborhood: 'Pueyrredón', city: 'Córdoba', province: 'Córdoba', postal_code: '5008', delivery_notes: 'Dejar bolsa en puerta', internal_notes: null, created_at: d(-5) },
]

// ─── Suscripciones ──────────────────────────────────────────────────────────

const SUBS = [
  { id: 'demo-s1', client_id: 'demo-c1', weight: '500g', grind_type: 'espresso' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 8500, status: 'active' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-001', mp_link: null, first_payment_date: d(-90), next_payment_date: d(5), next_shipping_date: d(2), created_at: d(-90) },
  { id: 'demo-s2', client_id: 'demo-c2', weight: '250g', grind_type: 'filtro' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 5500, status: 'active' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-002', mp_link: null, first_payment_date: d(-60), next_payment_date: d(12), next_shipping_date: d(3), created_at: d(-60) },
  { id: 'demo-s3', client_id: 'demo-c3', weight: '1kg', grind_type: 'grano' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 14000, status: 'active' as const, payment_method: 'transferencia' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: null, mp_link: null, first_payment_date: d(-45), next_payment_date: d(2), next_shipping_date: d(6), created_at: d(-45) },
  { id: 'demo-s4', client_id: 'demo-c4', weight: '500g', grind_type: 'aeropress' as const, frequency: 'monthly' as const, start_mode: 'express' as const, price: 8500, status: 'active' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-004', mp_link: null, first_payment_date: d(-30), next_payment_date: d(18), next_shipping_date: d(4), created_at: d(-30) },
  { id: 'demo-s5', client_id: 'demo-c5', weight: '250g', grind_type: 'espresso' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 5500, status: 'failed' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-005', mp_link: null, first_payment_date: d(-20), next_payment_date: d(-3), next_shipping_date: null, created_at: d(-20) },
  { id: 'demo-s6', client_id: 'demo-c6', weight: '500g', grind_type: 'filtro' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 8500, status: 'active' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-006', mp_link: null, first_payment_date: d(-15), next_payment_date: d(20), next_shipping_date: d(5), created_at: d(-15) },
  { id: 'demo-s7', client_id: 'demo-c7', weight: '1kg', grind_type: 'prensa' as const, frequency: 'monthly' as const, start_mode: 'batch' as const, price: 14000, status: 'paused' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: 'mp-007', mp_link: null, first_payment_date: d(-10), next_payment_date: null, next_shipping_date: null, created_at: d(-10) },
  { id: 'demo-s8', client_id: 'demo-c8', weight: '250g', grind_type: 'grano' as const, frequency: 'monthly' as const, start_mode: 'express' as const, price: 5500, status: 'pending' as const, payment_method: 'mercadopago' as const, delivery_preference: 'envio' as const, preferred_pickup_point_id: null, mp_preapproval_id: null, mp_link: 'https://ejemplo.com/mp', first_payment_date: null, next_payment_date: null, next_shipping_date: null, created_at: d(-5) },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

const clientById = (id: string) => CLIENTES.find(c => c.id === id)!
const subWithClient = (sub: typeof SUBS[0]): SubscriptionWithClient => ({
  ...sub,
  clients: clientById(sub.client_id),
})

// ─── Pagos ───────────────────────────────────────────────────────────────────

export const demoPayments: Payment[] = [
  { id: 'demo-p1', subscription_id: 'demo-s1', amount: 8500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-30), mp_payment_id: '12345001', card_last_four: '4242' },
  { id: 'demo-p2', subscription_id: 'demo-s1', amount: 8500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-60), mp_payment_id: '12345002', card_last_four: '4242' },
  { id: 'demo-p3', subscription_id: 'demo-s1', amount: 8500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-90), mp_payment_id: '12345003', card_last_four: '4242' },
  { id: 'demo-p4', subscription_id: 'demo-s2', amount: 5500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-30), mp_payment_id: '12345004', card_last_four: '1234' },
  { id: 'demo-p5', subscription_id: 'demo-s2', amount: 5500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-60), mp_payment_id: '12345005', card_last_four: '1234' },
  { id: 'demo-p6', subscription_id: 'demo-s3', amount: 14000, status: 'paid', payment_method: 'transferencia', payment_date: d(-30), mp_payment_id: null, card_last_four: null },
  { id: 'demo-p7', subscription_id: 'demo-s3', amount: 14000, status: 'paid', payment_method: 'transferencia', payment_date: d(-45), mp_payment_id: null, card_last_four: null },
  { id: 'demo-p8', subscription_id: 'demo-s4', amount: 8500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-30), mp_payment_id: '12345008', card_last_four: '9876' },
  { id: 'demo-p9', subscription_id: 'demo-s5', amount: 5500, status: 'failed', payment_method: 'mercadopago', payment_date: d(-3), mp_payment_id: '12345009', card_last_four: '0000' },
  { id: 'demo-p10', subscription_id: 'demo-s5', amount: 5500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-20), mp_payment_id: '12345010', card_last_four: '0000' },
  { id: 'demo-p11', subscription_id: 'demo-s6', amount: 8500, status: 'paid', payment_method: 'mercadopago', payment_date: d(-15), mp_payment_id: '12345011', card_last_four: '5555' },
  { id: 'demo-p12', subscription_id: 'demo-s7', amount: 14000, status: 'paid', payment_method: 'mercadopago', payment_date: d(-10), mp_payment_id: '12345012', card_last_four: '7777' },
]

// ─── Envíos ──────────────────────────────────────────────────────────────────

export const demoShipments: Shipment[] = [
  { id: 'demo-sh1', subscription_id: 'demo-s1', status: 'shipped', tracking_number: 'OCA123456', carrier: 'OCA', pickup_point_id: null, shipped_at: d(-2), delivered_at: null, created_at: d(-3), pickup_points: null },
  { id: 'demo-sh2', subscription_id: 'demo-s2', status: 'delivered', tracking_number: 'OCA789012', carrier: 'OCA', pickup_point_id: null, shipped_at: d(-10), delivered_at: d(-7), created_at: d(-12), pickup_points: null },
  { id: 'demo-sh3', subscription_id: 'demo-s3', status: 'delivered', tracking_number: 'AND001122', carrier: 'Andreani', pickup_point_id: null, shipped_at: d(-15), delivered_at: d(-12), created_at: d(-16), pickup_points: null },
  { id: 'demo-sh4', subscription_id: 'demo-s4', status: 'delivered', tracking_number: 'OCA334455', carrier: 'OCA', pickup_point_id: null, shipped_at: d(-8), delivered_at: d(-5), created_at: d(-9), pickup_points: null },
]

// ─── Envíos pendientes (para EnviosClient) ───────────────────────────────────

export const demoPendingShipments = SUBS
  .filter(s => s.status === 'active' && s.next_shipping_date)
  .map(sub => ({
    subscription: subWithClient(sub),
    client: clientById(sub.client_id),
    lastPayment: demoPayments.find(p => p.subscription_id === sub.id && p.status === 'paid') ?? null,
  }))

export const demoInTransitShipments = demoShipments
  .filter(sh => sh.status === 'shipped')
  .map(sh => {
    const sub = SUBS.find(s => s.id === sh.subscription_id)!
    return { ...sh, subscription: subWithClient(sub) }
  })

export const demoDeliveredShipments = demoShipments
  .filter(sh => sh.status === 'delivered')
  .map(sh => {
    const sub = SUBS.find(s => s.id === sh.subscription_id)!
    return { ...sh, subscription: subWithClient(sub) }
  })

// ─── Inventario ───────────────────────────────────────────────────────────────

export const demoLotes = [
  { id: 'demo-l1', nombre: 'Colombia Huila', perfil: 'Chocolate, caramelo, panela', nivel: 'medio', stock_kg: 18 },
  { id: 'demo-l2', nombre: 'Brasil Cerrado', perfil: 'Avellana, cacao, manteca', nivel: 'medio-oscuro', stock_kg: 26 },
  { id: 'demo-l3', nombre: 'Etiopía Guji', perfil: 'Durazno, jazmín, bergamota', nivel: 'claro', stock_kg: 9 },
  { id: 'demo-l4', nombre: 'Guatemala Antigua', perfil: 'Ciruela seca, especias', nivel: 'oscuro', stock_kg: 14 },
]

// ─── Reportes ─────────────────────────────────────────────────────────────────

export const demoReportesKpis = {
  active: 5,
  projected: 45000,
  paidTotal: 132000,
  failedCount: 1,
  mrr: 45000,
  churnRate: 0,
  activationRate: 87.5,
}

export const demoReportesMonthly = [
  { month: ym(-5), paid: 28000, failed: 5500 },
  { month: ym(-4), paid: 36500, failed: 0 },
  { month: ym(-3), paid: 36500, failed: 0 },
  { month: ym(-2), paid: 42000, failed: 8500 },
  { month: ym(-1), paid: 45000, failed: 0 },
  { month: ym(0), paid: 36500, failed: 5500 },
]

// ─── Exports principales ──────────────────────────────────────────────────────

export const demoClients: ClientWithSubscription[] = CLIENTES.map(c => ({
  ...c,
  subscriptions: SUBS.filter(s => s.client_id === c.id),
}))

export const demoWeekShipments: SubscriptionWithClient[] = SUBS
  .filter(s => s.status === 'active' && s.next_shipping_date && new Date(s.next_shipping_date) <= new Date(d(7)))
  .map(subWithClient)

export const demoUpcomingPayments: SubscriptionWithClient[] = SUBS
  .filter(s => s.status === 'active' && s.next_payment_date && new Date(s.next_payment_date) <= new Date(d(3)) && new Date(s.next_payment_date) >= today)
  .map(subWithClient)

export const demoUpcomingNext7: SubscriptionWithClient[] = SUBS
  .filter(s => s.status === 'active' && s.next_payment_date && new Date(s.next_payment_date) >= today && new Date(s.next_payment_date) <= new Date(d(7)))
  .map(subWithClient)

export const demoFailedWithDunning = SUBS
  .filter(s => s.status === 'failed')
  .map(sub => ({
    ...subWithClient(sub),
    lastDunning: { sent_at: d(-1), attempt_number: 1 },
  }))

export { CLIENTES as demoRawClients, SUBS as demoRawSubs, subWithClient, clientById }
