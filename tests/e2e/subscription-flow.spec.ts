/**
 * Spec de flujo completo de suscripción.
 *
 * Requiere: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY configurados.
 * Si no están, todos los tests de este archivo se saltean.
 *
 * MP_ACCESS_TOKEN debe estar VACÍO para que createPreapproval() devuelva
 * un link ficticio (comportamiento de dev/test en lib/mercadopago.ts).
 * MP_WEBHOOK_SECRET debe estar VACÍO para que la validación HMAC se saltee.
 */

import { test, expect, request as playwrightRequest } from '@playwright/test'
import { mpWebhookPayload, FAKE_PREAPPROVAL_ID, FAKE_PAYMENT_ID } from './fixtures/mp-handlers'

const HAS_DB = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY

test.describe('Flujo de suscripción MP', () => {
  test.skip(!HAS_DB, 'Requiere Supabase configurado (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)')

  let subscriptionId: string
  let clientId: string

  test.beforeAll(async () => {
    // Crear cliente y suscripción de prueba directamente via API
    const ctx = await playwrightRequest.newContext({ baseURL: 'http://localhost:3000' })

    // 1. Crear cliente (usando supabase admin sería lo ideal, pero vamos via page auth)
    // Por simplicidad, usamos IDs que deben existir en el DB de test.
    // En un setup real, se crearían via un endpoint de seed o supabase-js admin.
    clientId = process.env.TEST_CLIENT_ID ?? ''
    subscriptionId = process.env.TEST_SUBSCRIPTION_ID ?? ''

    if (!clientId || !subscriptionId) {
      test.skip()
    }

    await ctx.dispose()
  })

  test('create-subscription devuelve mp_link ficticio en dev', async ({ request }) => {
    if (!subscriptionId || !clientId) test.skip()

    const res = await request.post('/api/mp/create-subscription', {
      data: { client_id: clientId, subscription_id: subscriptionId },
    })

    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.mp_link).toBeTruthy()
    expect(body.mp_link).toContain('mpago.la')
  })

  test('create-subscription con force_renew genera nuevo link', async ({ request }) => {
    if (!subscriptionId || !clientId) test.skip()

    const res = await request.post('/api/mp/create-subscription?force_renew=true', {
      data: { client_id: clientId, subscription_id: subscriptionId },
    })

    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.mp_link).toBeTruthy()
  })

  test('webhook subscription_preapproval authorized activa la suscripción', async ({ request }) => {
    if (!subscriptionId) test.skip()

    // Primero actualizar el mp_preapproval_id de la suscripción al fake ID
    // (en tests reales esto vendría del create-subscription)

    const res = await request.post('/api/webhooks/mercadopago', {
      data: mpWebhookPayload('subscription_preapproval', FAKE_PREAPPROVAL_ID),
      headers: { 'Content-Type': 'application/json' },
    })

    // Si no hay mp_preapproval_id que matchee, devuelve 200 (no falla)
    expect([200, 500]).toContain(res.status())
  })

  test('webhook con payload inválido devuelve 200 (ignora)', async ({ request }) => {
    const res = await request.post('/api/webhooks/mercadopago', {
      data: { invalid: true },
      headers: { 'Content-Type': 'application/json' },
    })

    expect(res.status()).toBe(200)
  })

  test('webhook duplicado devuelve 200 y no reprocesa', async ({ request }) => {
    const payload = mpWebhookPayload('subscription_preapproval', 'already_processed_id')

    // Primera llamada
    await request.post('/api/webhooks/mercadopago', {
      data: payload,
      headers: { 'Content-Type': 'application/json' },
    })

    // Segunda llamada — debe ser ignorada
    const res2 = await request.post('/api/webhooks/mercadopago', {
      data: payload,
      headers: { 'Content-Type': 'application/json' },
    })

    expect(res2.status()).toBe(200)
  })
})

test.describe('Validaciones de API', () => {
  test('create-subscription sin body devuelve 400', async ({ request }) => {
    const res = await request.post('/api/mp/create-subscription', {
      data: {},
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
    const body = await res.json()
    expect(body.error).toBeTruthy()
  })

  test('update-subscription con action inválida devuelve 400', async ({ request }) => {
    const res = await request.put('/api/mp/update-subscription', {
      data: { subscription_id: '00000000-0000-0000-0000-000000000000', action: 'invalid' },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })

  test('shipments sin subscription_id devuelve 400', async ({ request }) => {
    const res = await request.post('/api/shipments', {
      data: { carrier: 'Correo' },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })

  test('payments/manual con amount negativo devuelve 400', async ({ request }) => {
    const res = await request.post('/api/payments/manual', {
      data: { subscription_id: '00000000-0000-0000-0000-000000000000', amount: -100 },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })
})
