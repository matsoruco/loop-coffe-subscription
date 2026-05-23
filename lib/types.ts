export type SubscriptionStatus = 'pending' | 'active' | 'paused' | 'failed' | 'cancelled'
export type PaymentStatus = 'paid' | 'failed' | 'pending'
export type ShipmentStatus = 'preparing' | 'shipped' | 'delivered'
export type PaymentMethod = 'mercadopago' | 'transferencia'

export interface Client {
  id: string
  name: string
  email: string
  phone: string | null
  street: string | null
  neighborhood: string | null
  city: string | null
  province: string | null
  postal_code: string | null
  delivery_notes: string | null
  internal_notes: string | null
  created_at: string
}

export interface PickupPoint {
  id: string
  name: string
  phone: string | null
  hours: string | null
  address: string
  active: boolean
}

export interface Subscription {
  id: string
  client_id: string
  weight: string
  grind_type: 'grano' | 'espresso' | 'filtro' | 'aeropress' | 'prensa'
  frequency: 'monthly'
  start_mode: 'express' | 'batch'
  price: number
  status: SubscriptionStatus
  payment_method: PaymentMethod
  delivery_preference: 'envio' | 'retiro'
  preferred_pickup_point_id: string | null
  mp_preapproval_id: string | null
  mp_link: string | null
  first_payment_date: string | null
  next_payment_date: string | null
  next_shipping_date: string | null
  created_at: string
}

export interface Payment {
  id: string
  subscription_id: string
  amount: number
  status: PaymentStatus
  payment_method: PaymentMethod
  payment_date: string | null
  mp_payment_id: string | null
  card_last_four: string | null
}

export interface Shipment {
  id: string
  subscription_id: string
  status: ShipmentStatus
  tracking_number: string | null
  carrier: string | null
  pickup_point_id: string | null
  shipped_at: string | null
  delivered_at: string | null
  created_at: string
  pickup_points?: PickupPoint | null
}

export interface ClientWithSubscription extends Client {
  subscriptions: Subscription[]
}

export interface SubscriptionWithClient extends Subscription {
  clients: Client
}

export interface BankConfig {
  id: string
  nombre_cuenta: string
  numero_cuenta: string
  cbu: string
  cuit: string
  updated_at: string
}

export interface BusinessConfig {
  id: string
  business_name: string
  tagline: string | null
  address: string | null
  phone: string | null
  contact_email: string | null
  website: string | null
  logo_url: string | null
  public_subscription_enabled: boolean
  public_subscription_path: string | null
  updated_at: string
}
