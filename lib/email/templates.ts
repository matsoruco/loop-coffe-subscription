const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

const LOGO_DATA_URI =
  'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzJFM0RBRSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik01IDkuNSBRIDcuNSAxMy42IDEwIDkuNSIvPjxwYXRoIGQ9Ik0xNCA5LjUgUSAxNi41IDEzLjYgMTkgOS41Ii8+PHBhdGggZD0iTTcgMTUgUSAxMiAyMSAxNyAxNSIvPjwvc3ZnPg=='

const header = `
  <div class="header">
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="vertical-align:middle">
          <div style="width:40px;height:40px;background:#fff;border-radius:8px;text-align:center;line-height:40px">
            <img src="${LOGO_DATA_URI}" width="24" height="24" alt="Loop" style="vertical-align:middle;display:inline-block">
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

export { BASE_URL }
