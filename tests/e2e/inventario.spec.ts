import { expect, test } from '@playwright/test'

test('inventario muestra lotes y permite crear uno', async ({ page }) => {
  await page.goto('/inventario')
  if (page.url().includes('/login')) {
    await page.getByLabel('Email').fill('demo@momotostadores.com')
    await page.getByLabel('Contraseña').fill('demo1234')
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await page.waitForURL('**/inventario')
  }

  await expect(page.getByRole('heading', { name: 'Inventario' })).toBeVisible()
  await expect(page.getByText('Lotes activos')).toBeVisible()

  await page.getByRole('button', { name: /Nuevo lote/ }).click()
  await page.getByPlaceholder('Colombia Huila').fill('Costa Rica Tarrazú')
  await page.getByPlaceholder('Chocolate, caramelo').fill('Miel, nuez')
  await page.getByLabel('Stock (kg)').fill('12')
  await page.getByRole('button', { name: /Agregar/ }).click()

  await expect(page.getByText('Costa Rica Tarrazú')).toBeVisible()
})
