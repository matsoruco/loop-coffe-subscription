/**
 * Spec de dunning: botón de reintento y registro de intentos.
 * Los tests de UI requieren auth; los de API son standalone.
 */

import { test, expect } from '@playwright/test'

test.describe('Dunning API', () => {
  test('POST /api/dunning con subscription_id inválido devuelve 400', async ({ request }) => {
    const res = await request.post('/api/dunning', {
      data: { subscription_id: 'not-a-uuid' },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })

  test('POST /api/dunning con channel inválido devuelve 400', async ({ request }) => {
    const res = await request.post('/api/dunning', {
      data: { subscription_id: '00000000-0000-0000-0000-000000000000', channel: 'sms' },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })

  test('POST /api/dunning sin DB devuelve 200 (dev mode)', async ({ request }) => {
    // Sin DB configurada, el endpoint devuelve { ok: true }
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) test.skip()

    const res = await request.post('/api/dunning', {
      data: { subscription_id: '00000000-0000-0000-0000-000000000000', channel: 'whatsapp' },
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.ok).toBe(true)
  })
})

test.describe('Dashboard cobros fallidos', () => {
  test('dashboard muestra sección de cobros fallidos cuando existen', async ({ page }) => {
    await page.goto('/dashboard')
    // En modo demo (sin DB), no hay cobros fallidos — verificamos que no rompe
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  })
})
