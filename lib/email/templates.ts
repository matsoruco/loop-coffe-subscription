const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

const LOGO_URL = `${BASE_URL}/logo2.png`

const header = `
  <div class="header">
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="vertical-align:middle">
          <div style="width:40px;height:40px;background:#fff;border-radius:8px;text-align:center;line-height:40px">
            <img src="${LOGO_URL}" width="24" height="24" alt="Loop" style="vertical-align:middle;display:inline-block">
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

export { BASE_URL }
