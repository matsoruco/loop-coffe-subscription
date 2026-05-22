# 📝 Loop — Lista de Pendientes (TODO)

Este es el listado centralizado de tareas, configuraciones y nuevas integraciones pendientes para el proyecto **Loop** antes y después del despliegue a producción.

---

## 🚀 Próximas Integraciones y Funcionalidades
- [ ] **Configurar Sentry** 🛠️
  - Integrar `@sentry/nextjs` en la aplicación.
  - Configurar la variable de entorno `SENTRY_DSN` en Vercel y local para monitoreo en tiempo real de errores.
- [ ] **Configurar Upstash Redis en Producción** ⚡
  - Crear base de datos Redis en Upstash para el Rate Limiting.
  - Configurar las variables `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` en Vercel para activar la protección de abuso por IP en los endpoints de autenticación y envío.

---

## 🔒 Checklist de Seguridad (Paso a Producción)
- [ ] **Endurecimiento de Supabase en Producción** 🛡️
  - Ajustar límites de correos por hora/IP en el dashboard de Supabase de producción (igual al `config.toml` local).
  - Configurar requerimientos de contraseñas seguras (mínimo 8 caracteres, números, caracteres especiales y mayúsculas).
  - Habilitar verificación obligatoria de cambio de contraseña (`Secure password change` habilitado).
- [ ] **Test de Integración de Seguridad** 🧪
  - Probar los flujos principales (login, signup, crear envío, crear pago manual) con las nuevas protecciones de autorización y verificar que no haya bloqueos incorrectos.

---

## ⚙️ Configuración y Despliegue
- [ ] **Variables de Entorno** 🌐
  - Verificar que todas las variables del `.env.local` estén cargadas correctamente en el panel de Vercel.
- [ ] **Migración de Base de Datos** 🗄️
  - Correr `supabase db push` para aplicar todas las migraciones SQL al proyecto productivo de Supabase.
- [ ] **Carga de Precios** 💰
  - Confirmar que la tabla `plan_prices` tiene los datos correspondientes en producción.
  - Opcional: Eliminar el fallback rígido en `lib/helpers.ts:PRECIOS` una vez que la DB esté poblada.
- [ ] **Webhooks de MercadoPago** 💳
  - Configurar el webhook de MercadoPago en producción apuntando a `https://[tu-dominio]/api/webhooks/mercadopago`.
  - Testear manualmente el flujo en staging utilizando la herramienta de simulación de MercadoPago.
