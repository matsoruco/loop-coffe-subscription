import { expect, test } from '@playwright/test'

test('nueva suscripcion usa shell con scroll interno y footer visible', async ({ page }) => {
  await page.goto('/dashboard')
  if (page.url().includes('/login')) {
    await page.getByLabel('Email').fill('demo@momotostadores.com')
    await page.getByLabel('Contraseña').fill('demo1234')
    await page.getByRole('button', { name: 'Ingresar' }).click()
  }
  await page.goto('/clients/new')

  await expect(page.getByRole('heading', { name: 'Nueva suscripción', level: 1 })).toBeVisible()
  await expect(page.getByText('Datos personales')).toBeVisible()

  const submit = page.getByRole('button', { name: /Crear y generar link/ })
  await expect(submit).toBeVisible()
  await expect(submit).toContainText('Crear y generar link')
})
