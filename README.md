# momotostadores · Backoffice

Sistema interno para gestionar suscripciones de café de especialidad. Permite crear clientes, generar links de pago con MercadoPago, registrar envíos y ver el historial de cobros.

## Levantar en local

**Requisitos:** Node.js 18+, cuenta en Supabase y (opcional) credenciales de MercadoPago.

```bash
npm install
cp .env.local .env.local   # ya existe, completar con los valores reales
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000). Redirige a `/login`.

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto en Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key pública de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (solo en servidor) |
| `MP_ACCESS_TOKEN` | Access token de MercadoPago. Si está vacío, se genera un link ficticio para desarrollo |
| `MP_WEBHOOK_SECRET` | Secret para validar la firma HMAC de los webhooks de MP. Si está vacío, se omite la validación (dev only) |
| `NEXT_PUBLIC_BASE_URL` | URL base del sitio (ej: `https://backoffice.momotostadores.com`) |
| `ADMIN_NOTIFY_WEBHOOK_URL` | (Opcional) URL de webhook para notificaciones al admin (Slack, Make, Zapier…). Se dispara cuando un cobro falla. |

## Base de datos

Correr `supabase-schema.sql` en el SQL Editor de Supabase. Crea las tablas `clients`, `subscriptions`, `payments`, `shipments`, `webhook_events`, `plan_prices`, `inventory_items` y `roast_batches` con RLS habilitado.

Crear el primer usuario en **Supabase → Authentication → Users → Add user**.

## Precios

Los precios se gestionan desde **Configuración → Precios** en el backoffice (tabla `plan_prices` en Supabase). Si la tabla está vacía, se usan los valores de `lib/helpers.ts:PRECIOS` como fallback.

| Peso | Precio base ARS |
|------|----------------|
| 250g | $8.500 |
| 500g | $15.000 |
| 1kg | $27.000 |

## Estructura

```
app/
  dashboard/        Métricas + checklist de envíos semanales
  clients/          Grid de clientes + modal nueva suscripción
  clients/[id]/     Ficha de cliente (pagos, envíos, notas)
  configuracion/    Precios editables (plan_prices en Supabase)
  reportes/         Gráfico de ingresos + exportar CSV
  inventario/       Stock de insumos editable + descuento auto al despachar
  tostados/         Lotes de café (CRUD)
  api/
    mp/create-subscription/   Genera el preapproval en MercadoPago
    mp/update-subscription/   Pausa / reactiva / cancela en MP + DB
    shipments/                 Registra envío + descuenta stock
    config/prices/             GET/PUT precios configurables
    clients/[id]/              PUT datos del cliente
    webhooks/mercadopago/      Recibe eventos de pago (HMAC + idempotencia)
components/         Sidebar, TrackingModal, Toast, MetricCard…
lib/
  supabase/         Clientes SSR (browser, server, admin, middleware)
  helpers.ts        Formatters y utilidades
  types.ts          Tipos TypeScript del dominio
proxy.ts            Protección de rutas (Next.js proxy convention)
supabase-schema.sql Schema SQL completo
```

## Deploy en Vercel

1. Conectar el repositorio en Vercel
2. Configurar las 6 variables de entorno en el panel de Vercel
3. En MercadoPago: configurar webhook apuntando a `https://[dominio]/api/webhooks/mercadopago`
