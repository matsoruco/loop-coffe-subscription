const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

const LOGO_B64 = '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'

const header = `
  <div class="header">
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="vertical-align:middle">
          <div style="width:40px;height:40px;background:#fff;border-radius:8px;text-align:center;line-height:40px">
            <img src="data:image/png;base64,${LOGO_B64}" width="40" height="40" alt="Loop" style="display:block;border-radius:8px">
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
      <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
      <a href="${resetLink}" class="btn">Restablecer contraseña</a>
      <p class="note">Este link expira en 1 hora. Si no solicitaste esto, podés ignorar este mail.</p>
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
      <p>Confirmá tu email para registrar <strong>${businessName}</strong> en Loop.</p>
      <a href="${confirmLink}" class="btn">Confirmar email</a>
      <p class="note">Una vez confirmado tu email, un administrador revisará y aprobará tu cuenta. Te avisaremos cuando esté lista.</p>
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
      <p><strong>${invitedBy}</strong> te invitó a unirte a <strong>${businessName}</strong> en Loop como <strong>${rolLabel}</strong>.</p>
      <a href="${acceptLink}" class="btn">Aceptar invitación</a>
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
      <p>¡Buenas noticias! Tu cuenta para <strong>${businessName}</strong> ha sido aprobada y ya está activa en Loop.</p>
      <p>Ya podés ingresar a tu panel para configurar tu negocio y empezar a gestionar tus suscripciones.</p>
      <a href="${dashboardLink}" class="btn">Ir al Dashboard</a>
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
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #1a1a1a;">Nuevo mensaje de contacto</h2>
      <p>Has recibido un nuevo mensaje desde el formulario de contacto de la web de Loop:</p>
      
      <table cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; width: 120px; font-size: 14px; color: #666;">Nombre:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;">${name}</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; font-size: 14px; color: #666;">Email:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;"><a href="mailto:${email}">${email}</a></td>
        </tr>
        ${roastery ? `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px 0; font-weight: bold; font-size: 14px; color: #666;">Tostaduría:</td>
          <td style="padding: 8px 0; font-size: 14px; color: #1a1a1a;">${roastery}</td>
        </tr>` : ''}
      </table>
      
      <div style="background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 16px; margin-top: 16px;">
        <p style="margin: 0; font-weight: bold; font-size: 12px; color: #888; text-transform: uppercase; margin-bottom: 8px;">Mensaje:</p>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #333; white-space: pre-wrap;">${message}</p>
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
  const firstName = clientName.split(' ')[0]
  const body = pickupPointName
    ? `Tu café <strong>${plan}</strong> ya está en camino hacia <strong>${pickupPointName}</strong>. En breve te avisamos cuando esté listo para retirar.`
    : `Tu café <strong>${plan}</strong> ya está en camino con ${carrier ?? 'el correo'}. Tu número de seguimiento es: <strong>${tracking}</strong>.`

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
      <p>Tu código de verificación para suscribirte a <strong>${businessName}</strong>:</p>
      <div style="text-align:center;margin:28px 0">
        <span style="font-size:40px;font-weight:700;letter-spacing:10px;color:#1a1a1a;font-family:monospace">${code}</span>
      </div>
      <p class="note">Ingresá este código en el formulario. Expira en 10 minutos.</p>
      <hr class="divider">
      <p class="note">Si no solicitaste esta suscripción, ignorá este mail.</p>
    </div>
    <div class="footer">Loop Roasters · Este es un email automático, no respondas a este mensaje.</div>
  `)
}

export { BASE_URL }
