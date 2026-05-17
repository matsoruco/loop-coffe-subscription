import { expect, test } from '@playwright/test'

test('navegacion principal del sidebar', async ({ page }) => {
  await page.goto('/dashboard')
  if (page.url().includes('/login')) {
    await page.getByLabel('Email').fill('demo@momotostadores.com')
    await page.getByLabel('Contraseña').fill('demo1234')
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await page.waitForURL('**/dashboard')
  }

  await page.getByRole('link', { name: 'Inventario' }).click()
  await expect(page).toHaveURL(/\/inventario$/)
  await expect(page.getByRole('heading', { name: 'Inventario' })).toBeVisible()

  await page.getByRole('link', { name: 'Clientes' }).click()
  await expect(page).toHaveURL(/\/clients$/)
  await expect(page.getByRole('heading', { name: 'Clientes' })).toBeVisible()
})
