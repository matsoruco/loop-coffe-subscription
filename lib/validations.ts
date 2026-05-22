import { z } from 'zod'

const uuid = z.string().uuid()

export const createSubscriptionSchema = z.object({
  client_id: uuid,
  subscription_id: uuid,
})

export const updateSubscriptionSchema = z.object({
  subscription_id: uuid,
  action: z.enum(['pause', 'resume', 'cancel']),
})

export const clientUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().nullable().optional(),
  street: z.string().nullable().optional(),
  neighborhood: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  province: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  delivery_notes: z.string().nullable().optional(),
}).refine(data => Object.keys(data).length > 0, { message: 'No fields to update' })

export const shipmentCreateSchema = z.object({
  subscription_id: uuid,
  carrier: z.string().optional(),
  tracking_number: z.string().optional(),
  pickup_point_id: uuid.optional(),
}).refine(
  data => data.tracking_number || data.pickup_point_id,
  { message: 'tracking_number or pickup_point_id required' }
)

export const manualPaymentSchema = z.object({
  subscription_id: uuid,
  amount: z.number().positive(),
})

export const pricesUpdateSchema = z.object({
  prices: z.array(z.object({
    weight: z.enum(['250g', '500g', '1kg']),
    price: z.number().positive(),
  })).min(1),
})

export const bankConfigSchema = z.object({
  nombre_cuenta: z.string().min(1),
  numero_cuenta: z.string().min(1),
  cbu: z.string().min(22).max(22),
  cuit: z.string().min(11).max(13),
})

export const businessConfigSchema = z.object({
  business_name: z.string().min(1),
  tagline: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  contact_email: z.string().email().nullable().optional(),
  website: z.string().url().nullable().optional(),
  logo_url: z.string().url().nullable().optional(),
})

export const pickupPointSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  phone: z.string().optional(),
  hours: z.string().optional(),
})

export const pickupPointUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  phone: z.string().nullable().optional(),
  hours: z.string().nullable().optional(),
  active: z.boolean().optional(),
})

export const mpWebhookPayloadSchema = z.object({
  type: z.string(),
  data: z.object({ id: z.string() }),
})
