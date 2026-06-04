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

const stripNonDigits = (val: unknown) => (typeof val === 'string' ? val.replace(/\D/g, '') : val)

export const bankConfigSchema = z.object({
  nombre_cuenta: z.string().min(1, 'El nombre de la cuenta es obligatorio'),
  numero_cuenta: z.string().min(1, 'El número de cuenta es obligatorio'),
  cbu: z.preprocess(stripNonDigits, z.string().regex(/^\d{22}$/, 'El CBU debe tener 22 dígitos')),
  cuit: z.preprocess(stripNonDigits, z.string().regex(/^\d{11}$/, 'El CUIT debe tener 11 dígitos')),
})

const emptyToNull = (val: unknown) => (val === '' ? null : val)

export const businessConfigSchema = z.object({
  business_name: z.string().min(1, 'El nombre del negocio es obligatorio'),
  phone: z.string().min(1, 'El número de teléfono es obligatorio'),
  contact_email: z.string().min(1, 'El email de contacto es obligatorio').email('El email de contacto no es válido'),
  tagline: z.preprocess(emptyToNull, z.string().nullable().optional()),
  address: z.preprocess(emptyToNull, z.string().nullable().optional()),
  website: z.preprocess(emptyToNull, z.string().url('El sitio web debe ser una URL válida').nullable().optional()),
  logo_url: z.preprocess(emptyToNull, z.string().url('El logo debe ser una URL válida').nullable().optional()),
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
