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
| `NEXT_PUBLIC_BASE_URL` | URL base del sitio (ej: `https://backoffice.looptoasters.com`) |
| `ADMIN_NOTIFY_WEBHOOK_URL` | (Opcional) Webhook para notificaciones al admin (Slack, Make, Zapier…). Se dispara cuando un cobro falla. |
| `UPSTASH_REDIS_REST_URL` | (Opcional) URL REST de Upstash Redis para rate limiting. Si está vacío, el rate limiting se desactiva. |
| `UPSTASH_REDIS_REST_TOKEN` | (Opcional) Token de Upstash Redis. |

## Base de datos

Las migraciones están en `supabase/migrations/`. Aplicarlas con:

```bash
# Con Supabase CLI
supabase db push

# O manualmente: correr cada archivo .sql en orden en el SQL Editor de Supabase
```

Crear el primer usuario en **Supabase → Authentication → Users → Add user**.

### Super admins de la plataforma

El panel `/admin` lo usan usuarios listados en la tabla `platform_admins`. Login unificado en `/login`: si el usuario está en `platform_admins` se lo redirige a `/admin`, si está en `org_members` a `/dashboard`.

Para dar de alta un nuevo super admin:

1. Crear el usuario en Supabase Auth (mismo paso que arriba).
2. Insertarlo en la tabla:

```sql
INSERT INTO platform_admins (user_id, role, notes)
SELECT id, 'super_admin', 'Alta manual'
FROM auth.users WHERE email = 'nuevo.admin@ejemplo.com';
```

La migration `20260522000005_platform_admins.sql` siembra al primer admin (`matias.soruco@loop.com`) si existe en `auth.users`.

## Precios

Los precios se gestionan desde **Configuración → Precios** en el backoffice (tabla `plan_prices` en Supabase). Si la tabla está vacía, se usa el fallback en `lib/helpers.ts:PRECIOS`.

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
    mp/create-subscription/   Genera el preapproval en MercadoPago (?force_renew=true renueva link)
    mp/update-subscription/   Pausa / reactiva / cancela en MP + DB
    shipments/                 Registra envío + descuenta stock
    dunning/                   Registra intentos de reenvío de link al cliente
    config/prices/             GET/PUT precios configurables
    clients/[id]/              PUT datos del cliente
    webhooks/mercadopago/      Recibe eventos de pago (HMAC + idempotencia + reintentos)
components/         Sidebar, TrackingModal, Toast, MetricCard…
lib/
  supabase/         Clientes SSR (browser, server, admin, middleware)
  helpers.ts        Formatters y utilidades
  types.ts          Tipos TypeScript del dominio
  logger.ts         Logger JSON estructurado (info/warn/error)
  validations.ts    Schemas Zod para todos los endpoints
  api.ts            Helper parseBody para validar request bodies
  ratelimit.ts      Rate limiting con Upstash Redis (no-op si no hay vars)
proxy.ts            Protección de rutas (Next.js middleware convention)
supabase/migrations/  Migraciones SQL versionadas
```

## Deploy en Vercel

1. Conectar el repositorio en Vercel
2. Configurar las variables de entorno en el panel de Vercel (ver tabla arriba)
3. En MercadoPago: configurar webhook apuntando a `https://[dominio]/api/webhooks/mercadopago`
4. (Opcional) Crear una base en [Upstash](https://upstash.com/) y agregar las vars `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` para activar el rate limiting

## Checklist antes de salir a producción

- [ ] Configurar `SENTRY_DSN` e integrar `@sentry/nextjs` para observabilidad de errores
- [ ] Verificar que todas las variables de entorno están seteadas en Vercel
- [ ] Correr `supabase db push` con las migraciones en el proyecto productivo
- [ ] Confirmar que `plan_prices` tiene datos (y eliminar el fallback en `lib/helpers.ts:PRECIOS`)
- [ ] Testear manualmente el flujo webhook MP en staging con la herramienta de simulación de MP
