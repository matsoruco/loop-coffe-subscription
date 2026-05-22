/**
 * Helpers para mockear la API de MercadoPago en tests E2E con Playwright.
 * Usa page.route() para interceptar llamadas desde el browser
 * y request.fetch() fake data para endpoints de servidor.
 *
 * NOTA: Los endpoints de servidor (webhooks, create-subscription) llaman a MP
 * directamente desde Node. En tests, MP_ACCESS_TOKEN está vacío, por lo que
 * createPreapproval() ya devuelve un link ficticio automáticamente.
 *
 * Para fetchPreapproval / fetchAuthorizedPayment usamos un servidor MSW-less:
 * configurar MP_ACCESS_TOKEN como 'test' en .env.test y que los tests
 * intercepten en la capa de red con page.route si se testea desde browser.
 */

import type { Page } from '@playwright/test'

const FAKE_PREAPPROVAL_ID = 'test_preapproval_123'
const FAKE_PAYMENT_ID = 'test_payment_456'

export function fakePreapproval(status: 'authorized' | 'cancelled' | 'pending' = 'authorized') {
  return {
    id: FAKE_PREAPPROVAL_ID,
    init_point: `https://mpago.la/test/${FAKE_PREAPPROVAL_ID}`,
    status,
    payer_email: 'test@example.com',
  }
}

export function fakeAuthorizedPayment(status: 'approved' | 'rejected' = 'approved') {
  return {
    id: FAKE_PAYMENT_ID,
    preapproval_id: FAKE_PREAPPROVAL_ID,
    status,
    transaction_amount: 15000,
  }
}

/** Intercepta llamadas a api.mercadopago.com desde el browser (si aplica) */
export async function mockMercadoPago(page: Page, mpStatus: 'approved' | 'rejected' = 'approved') {
  await page.route('https://api.mercadopago.com/preapproval', route =>
    route.fulfill({ json: fakePreapproval() })
  )
  await page.route('https://api.mercadopago.com/preapproval/**', route =>
    route.fulfill({ json: fakePreapproval() })
  )
  await page.route('https://api.mercadopago.com/authorized_payments/**', route =>
    route.fulfill({ json: fakeAuthorizedPayment(mpStatus) })
  )
}

/** Construye el payload de webhook MP para tests */
export function mpWebhookPayload(type: 'subscription_preapproval' | 'subscription_authorized_payment', id: string) {
  return { type, data: { id } }
}

export { FAKE_PREAPPROVAL_ID, FAKE_PAYMENT_ID }
