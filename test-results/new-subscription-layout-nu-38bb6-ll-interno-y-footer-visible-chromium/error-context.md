# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: new-subscription-layout.spec.ts >> nueva suscripcion usa shell con scroll interno y footer visible
- Location: tests/e2e/new-subscription-layout.spec.ts:3:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Nueva suscripción', level: 1 })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Nueva suscripción', level: 1 })

```

```yaml
- text: m
- heading "momotostadores" [level=1]
- text: Backoffice · Equipo interno Email
- textbox "Email":
  - /placeholder: usuario@momotostadores.com
- text: Contraseña
- textbox "Contraseña":
  - /placeholder: ••••••••
- button "Ingresar"
- alert
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | 
  3  | test('nueva suscripcion usa shell con scroll interno y footer visible', async ({ page }) => {
  4  |   await page.goto('/dashboard')
  5  |   if (page.url().includes('/login')) {
  6  |     await page.getByLabel('Email').fill('demo@momotostadores.com')
  7  |     await page.getByLabel('Contraseña').fill('demo1234')
  8  |     await page.getByRole('button', { name: 'Ingresar' }).click()
  9  |   }
  10 |   await page.goto('/clients/new')
  11 | 
> 12 |   await expect(page.getByRole('heading', { name: 'Nueva suscripción', level: 1 })).toBeVisible()
     |                                                                                    ^ Error: expect(locator).toBeVisible() failed
  13 |   await expect(page.getByText('Datos personales')).toBeVisible()
  14 | 
  15 |   const submit = page.getByRole('button', { name: /Crear y generar link/ })
  16 |   await expect(submit).toBeVisible()
  17 |   await expect(submit).toContainText('Crear y generar link')
  18 | })
  19 | 
```