import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { checkPublicLimit } from '@/lib/ratelimit'
import { createPreapproval } from '@/lib/mercadopago'
import { z } from 'zod'
import { createHash } from 'crypto'

const schema = z.object({
  slug: z.string().min(1).max(50),
  verified_token: z.string().min(1),
  client: z.object({
    name: z.string().min(1).max(200),
    phone: z.string().min(1).max(50),
    street: z.string().min(1).max(300),
    city: z.string().min(1).max(100),
    province: z.string().optional(),
    postal_code: z.string().optional(),
    neighborhood: z.string().optional(),
    delivery_notes: z.string().max(500).optional(),
  }),
  subscription: z.object({
    plan_id: z.string().uuid(),
    grind_type: z.enum(['grano', 'espresso', 'filtro', 'aeropress', 'prensa']),
  }),
})

const GRIND_LABEL: Record<string, string> = {
  grano: 'En grano', espresso: 'Espresso', filtro: 'Filtro',
  aeropress: 'Aeropress', prensa: 'Prensa francesa',
}

export async function POST(request: NextRequest) {
  const rl = await checkPublicLimit(request, 'pub-submit', 3, '1 h')
  if (rl.limited) return rl.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Resolver org con MP token
  const { data: org } = await admin
    .from('organizations')
    .select('id, mp_access_token, business_config(public_subscription_enabled)')
    .eq('slug', data.slug)
    .maybeSingle()

  if (!org) return NextResponse.json({ error: 'Negocio no encontrado.' }, { status: 404 })

  const config = Array.isArray(org.business_config) ? org.business_config[0] : org.business_config
  if (!config?.public_subscription_enabled || !org.mp_access_token) {
    return NextResponse.json({ error: 'Suscripción pública no disponible.' }, { status: 403 })
  }

  // Validar verified_token
  const verifiedTokenHash = createHash('sha256').update(data.verified_token).digest('hex')

  const { data: tokenRow } = await admin
    .from('public_signup_tokens')
    .select('*')
    .eq('org_id', org.id)
    .eq('verified_token_hash', verifiedTokenHash)
    .not('verified_at', 'is', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (!tokenRow) {
    return NextResponse.json({ error: 'Sesión inválida o expirada. Empezá de nuevo.' }, { status: 401 })
  }

  // Evitar doble-submit: invalidar el token antes de crear registros
  await admin.from('public_signup_tokens').delete().eq('id', tokenRow.id)

  // Verificar que el plan pertenece a esta org y está activo
  const { data: plan } = await admin
    .from('plans')
    .select('id, label, price, mp_init_point')
    .eq('id', data.subscription.plan_id)
    .eq('org_id', org.id)
    .eq('is_active', true)
    .maybeSingle()

  if (!plan) {
    return NextResponse.json({ error: 'Plan no disponible.' }, { status: 400 })
  }

  // Crear client
  const { data: client, error: clientError } = await admin
    .from('clients')
    .insert({
      org_id: org.id,
      name: data.client.name,
      email: tokenRow.email,
      phone: data.client.phone,
      street: data.client.street,
      city: data.client.city,
      province: data.client.province ?? null,
      postal_code: data.client.postal_code ?? null,
      neighborhood: data.client.neighborhood ?? null,
      delivery_notes: data.client.delivery_notes ?? null,
    })
    .select()
    .single()

  if (clientError) {
    console.error('[public/signup/submit] client insert error:', clientError.message)
    return NextResponse.json({ error: 'No se pudo registrar. Intentá de nuevo.' }, { status: 500 })
  }

  // Crear subscription en pending
  const { data: sub, error: subError } = await admin
    .from('subscriptions')
    .insert({
      org_id: org.id,
      client_id: client.id,
      plan_id: plan.id,
      weight: plan.label,
      grind_type: data.subscription.grind_type,
      price: plan.price,
      status: 'pending',
    })
    .select()
    .single()

  if (subError) {
    await admin.from('clients').delete().eq('id', client.id)
    console.error('[public/signup/submit] sub insert error:', subError.message)
    return NextResponse.json({ error: 'No se pudo registrar. Intentá de nuevo.' }, { status: 500 })
  }

  // Flujo con preapproval_plan: redirigir al init_point del plan
  if (plan.mp_init_point) {
    await admin.from('subscriptions').update({ mp_link: plan.mp_init_point }).eq('id', sub.id)
    return NextResponse.json({ ok: true, mp_link: plan.mp_init_point })
  }

  // Fallback: crear preapproval standalone (cuentas sin plan sincronizado)
  try {
    const mpData = await createPreapproval({
      reason: `Suscripción - ${plan.label} ${GRIND_LABEL[data.subscription.grind_type] ?? data.subscription.grind_type}`,
      amount: plan.price,
      payerEmail: tokenRow.email,
      accessToken: org.mp_access_token,
    })

    await admin
      .from('subscriptions')
      .update({ mp_link: mpData.init_point, mp_preapproval_id: mpData.id })
      .eq('id', sub.id)

    return NextResponse.json({ ok: true, mp_link: mpData.init_point })
  } catch (err) {
    // Rollback client + sub si MP falla
    await admin.from('subscriptions').delete().eq('id', sub.id)
    await admin.from('clients').delete().eq('id', client.id)
    console.error('[public/signup/submit] MP error:', String(err))
    return NextResponse.json({ error: 'Error al generar el link de pago. Intentá de nuevo.' }, { status: 500 })
  }
}
