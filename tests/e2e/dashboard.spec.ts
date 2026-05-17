import { expect, test } from '@playwright/test'

test('dashboard renderiza metricas y checklist', async ({ page }) => {
  await page.goto('/dashboard')
  if (page.url().includes('/login')) {
    await page.getByLabel('Email').fill('demo@momotostadores.com')
    await page.getByLabel('Contraseña').fill('demo1234')
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await page.waitForURL('**/dashboard')
  }

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByText('Suscriptores')).toBeVisible()
  await expect(page.getByText('Ingreso del mes')).toBeVisible()
  await expect(page.getByText('Ingreso proyectado')).toBeVisible()
  await expect(page.getByText('Envíos esta semana')).toBeVisible()
  await expect(page.getByText('Pagos fallidos')).toBeVisible()
})
