const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

/** Escapa texto provisto por usuarios antes de interpolarlo en el HTML del email. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const header = `
  <div class="header">
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="vertical-align:middle">
          <div style="width:40px;height:40px;background:#fff;border-radius:8px;text-align:center;line-height:40px">
            <img src="${BASE_URL}/email-logo.png" width="40" height="40" alt="Loop" style="display:block;border-radius:8px">
          </div>
        </td>
        <td style="vertical-align:middle;padding-left:14px">
          <h1 style="color:#fff;margin:0;font-size:18px;font-weight:600;letter-spacing:-.01em">Loop</h1>
        </td>
      </tr>
    </table>
  </div>`

const base = (content: string) => `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Loop Roasters</title>
<style>
  body{margin:0;padding:0;background:#f5f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1a1a1a}
  .wrap{max-width:560px;margin:40px auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #e8e4e0}
  .header{background:#2E3DAE;padding:28px 36px}
  .header table{border-collapse:collapse}
  .body{padding:36px}
  .body p{margin:0 0 16px;font-size:15px;line-height:1.6;color:#333}
  .btn{display:inline-block;background:#2E3DAE;color:#fff!important;text-decoration:none;padding:12px 28px;border-radius:7px;font-size:15px;font-weight:600;margin:8px 0 20px}
  .note{font-size:12.5px!important;color:#888!important;margin-top:4px!important}
  .divider{border:none;border-top:1px solid #eee;margin:24px 0}
  .footer{padding:20px 36px;font-size:12px;color:#999;background:#fafafa;border-top:1px solid #eee}
</style>
</head>
<body><div class="wrap">${content}</div></body></html>`

export function forgotPasswordEmail(resetLink: string) {
  return base(`
    ${header}
    <div class="body">
      <p>Te llegó este mail porque quisiste cambiar tu contraseña.</p>
      <a href="${resetLink}" class="btn">Cambiar contraseña</a>
      <p class="note">Este link dura 1 hora. Si no fuiste vos, ignoralo y seguí con tu día.</p>
      <hr class="divider">
      <p class="note">Si el botón no funciona, copiá y pegá este link en tu navegador:<br><a href="${resetLink}" style="color:#2E3DAE;word-break:break-all">${resetLink}</a></p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export function signupConfirmEmail(confirmLink: string, businessName: string) {
  return base(`
    ${header}
    <div class="body">
      <p>Confirmá tu mail y dejamos andando <strong>${escapeHtml(businessName)}</strong> en Loop.</p>
      <a href="${confirmLink}" class="btn">Confirmar mail</a>
      <p class="note">Cuando confirmes, revisamos el alta y te avisamos apenas esté lista.</p>
      <hr class="divider">
      <p class="note">Este link expira en 24 horas. Si no creaste esta cuenta, podés ignorar este mail.</p>
      <p class="note">Si el botón no funciona, copiá y pegá este link:<br><a href="${confirmLink}" style="color:#2E3DAE;word-break:break-all">${confirmLink}</a></p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export function teamInviteEmail({
  invitedBy,
  businessName,
  role,
  acceptLink,
}: {
  invitedBy: string
  businessName: string
  role: string
  acceptLink: string
}) {
  const rolLabel = role === 'admin' ? 'Admin (acceso completo)' : 'Usuario (acceso operativo)'
  return base(`
    ${header}
    <div class="body">
      <p><strong>${escapeHtml(invitedBy)}</strong> te invitó a entrar a <strong>${escapeHtml(businessName)}</strong> en Loop como <strong>${rolLabel}</strong>.</p>
      <a href="${acceptLink}" class="btn">Entrar al equipo</a>
      <p class="note">Este link expira en 48 horas.</p>
      <hr class="divider">
      <p class="note">Si el botón no funciona, copiá y pegá este link:<br><a href="${acceptLink}" style="color:#2E3DAE;word-break:break-all">${acceptLink}</a></p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export function accountApprovedEmail(businessName: string) {
  const dashboardLink = `${BASE_URL}/dashboard`
  return base(`
    ${header}
    <div class="body">
      <p>Ya está. <strong>${escapeHtml(businessName)}</strong> quedó activa en Loop.</p>
      <p>Entrá y dejemos todo ordenado de una vez.</p>
      <a href="${dashboardLink}" class="btn">Entrar a Loop</a>
      <hr class="divider">
      <p class="note">Si el botón no funciona, copiá y pegá este link en tu navegador:<br><a href="${dashboardLink}" style="color:#2E3DAE;word-break:break-all">${dashboardLink}</a></p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export function contactFormEmail({
  name,
  email,
  roastery,
  message,
}: {
  name: string
  email: string
  roastery?: string
  message: string
}) {
  return base(`
    ${header}
    <div class="body">
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #1a1a1a;">Nuevo mensaje desde la web</h2>
      <p>Entró una consulta nueva desde el formulario de contacto de Loop.</p>
      
      <table cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; width: 120px; font-size: 14px; color: #666;">Nombre:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;">${escapeHtml(name)}</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; font-size: 14px; color: #666;">Email:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;"><a href="mailto:${encodeURIComponent(email)}">${escapeHtml(email)}</a></td>
        </tr>
        ${roastery ? `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; font-size: 14px; color: #666;">Tostaduría:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;">${escapeHtml(roastery)}</td>
        </tr>` : ''}
      </table>
      
      <div style="background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 16px; margin-top: 16px;">
        <p style="margin: 0; font-weight: bold; font-size: 12px; color: #888; text-transform: uppercase; margin-bottom: 8px;">Mensaje:</p>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #333; white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>
    </div>
    <div class="footer">Loop Roasters · Formulario de contacto</div>
  `)
}

export function shipmentNotificationEmail({
  clientName,
  plan,
  tracking,
  carrier,
  pickupPointName,
}: {
  clientName: string
  plan: string
  tracking?: string
  carrier?: string
  pickupPointName?: string
}) {
  const firstName = escapeHtml(clientName.split(' ')[0] ?? '')
  const body = pickupPointName
    ? `Tu café <strong>${escapeHtml(plan)}</strong> ya está en camino hacia <strong>${escapeHtml(pickupPointName)}</strong>. En breve te avisamos cuando esté listo para retirar.`
    : `Tu café <strong>${escapeHtml(plan)}</strong> ya está en camino con ${escapeHtml(carrier ?? 'el correo')}. Tu número de seguimiento es: <strong>${escapeHtml(tracking ?? '')}</strong>.`

  return base(`
    ${header}
    <div class="body">
      <p>¡Hola ${firstName}! ☕</p>
      <p>${body}</p>
      <p>¡Que lo disfrutes!</p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export function publicSignupCodeEmail(code: string, businessName: string) {
  return base(`
    ${header}
    <div class="body">
      <p>Tu código para suscribirte a <strong>${escapeHtml(businessName)}</strong>:</p>
      <div style="text-align:center;margin:28px 0">
        <span style="font-size:40px;font-weight:700;letter-spacing:10px;color:#1a1a1a;font-family:monospace">${code}</span>
      </div>
      <p class="note">Poné este código en el formulario. Dura 10 minutos.</p>
      <hr class="divider">
      <p class="note">Si no solicitaste esta suscripción, ignorá este mail.</p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export { BASE_URL }
