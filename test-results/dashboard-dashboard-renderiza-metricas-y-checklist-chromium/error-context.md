# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> dashboard renderiza metricas y checklist
- Location: tests/e2e/dashboard.spec.ts:3:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForURL: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for navigation to "**/dashboard" until "load"
============================================================
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - generic [ref=e5]: m
      - generic [ref=e6]:
        - heading "momotostadores" [level=1] [ref=e7]
        - text: Backoffice · Equipo interno
    - generic [ref=e8]:
      - generic [ref=e9]: Email o contraseña incorrectos
      - generic [ref=e10]:
        - generic [ref=e11]: Email
        - textbox "Email" [ref=e12]:
          - /placeholder: usuario@momotostadores.com
          - text: demo@momotostadores.com
      - generic [ref=e13]:
        - generic [ref=e14]: Contraseña
        - textbox "Contraseña" [ref=e15]:
          - /placeholder: ••••••••
          - text: demo1234
      - button "Ingresar" [ref=e16] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=e22] [cursor=pointer]:
    - img [ref=e23]
  - alert [ref=e26]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | 
  3  | test('dashboard renderiza metricas y checklist', async ({ page }) => {
  4  |   await page.goto('/dashboard')
  5  |   if (page.url().includes('/login')) {
  6  |     await page.getByLabel('Email').fill('demo@momotostadores.com')
  7  |     await page.getByLabel('Contraseña').fill('demo1234')
  8  |     await page.getByRole('button', { name: 'Ingresar' }).click()
> 9  |     await page.waitForURL('**/dashboard')
     |                ^ Error: page.waitForURL: Test timeout of 30000ms exceeded.
  10 |   }
  11 | 
  12 |   await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  13 |   await expect(page.getByText('Suscriptores')).toBeVisible()
  14 |   await expect(page.getByText('Ingreso del mes')).toBeVisible()
  15 |   await expect(page.getByText('Ingreso proyectado')).toBeVisible()
  16 |   await expect(page.getByText('Envíos esta semana')).toBeVisible()
  17 |   await expect(page.getByText('Pagos fallidos')).toBeVisible()
  18 | })
  19 | 
```