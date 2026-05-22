import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendMail } from '@/lib/email/resend'
import { forgotPasswordEmail, BASE_URL } from '@/lib/email/templates'
import { z } from 'zod'
import { parseBody } from '@/lib/api'

const schema = z.object({ email: z.string().email() })

export async function POST(request: NextRequest) {
  const { data, error } = await parseBody(request, schema)
  if (error) return error

  // Siempre responder igual para no filtrar si el email existe
  const ok = NextResponse.json({ ok: true })

  const admin = createAdminClient()
  if (!admin) return ok

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'recovery',
    email: data.email,
    options: { redirectTo: `${BASE_URL}/reset-password` },
  })

  if (linkError || !linkData?.properties?.action_link) return ok

  try {
    await sendMail({
      to: data.email,
      subject: 'Restablecer contraseña — Loop',
      html: forgotPasswordEmail(linkData.properties.action_link),
    })
  } catch {
    // No exponer errores de envío al cliente
  }

  return ok
}
