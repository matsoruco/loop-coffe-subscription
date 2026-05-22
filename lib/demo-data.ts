import type { ClientWithSubscription, SubscriptionWithClient } from '@/lib/types'

const today = new Date()
const d = (offset: number) => {
  const dt = new Date(today)
  dt.setDate(today.getDate() + offset)
  return dt.toISOString()
}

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

const clientById = (id: string) => CLIENTES.find(c => c.id === id)!
const subWithClient = (sub: typeof SUBS[0]): SubscriptionWithClient => ({
  ...sub,
  clients: clientById(sub.client_id),
})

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
