import { NextRequest, NextResponse } from 'next/server'
import { sendMail } from '@/lib/email/resend'
import { contactFormEmail } from '@/lib/email/templates'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { checkEmailLimit, setEmailLimitCookie } from '@/lib/ratelimit'

const schema = z.object({
  name: z.string().min(1, 'Por favor, contanos tu nombre para saber cómo llamarte.'),
  email: z.string().email('El correo electrónico no parece ser válido. ¿Podrías verificar que esté bien escrito?'),
  roastery: z.string().optional(),
  message: z.string().min(5, '¡Contanos un poquito más! Escribí un mensaje de al menos 5 caracteres para que podamos entender mejor tu consulta.'),
})

export async function POST(request: NextRequest) {
  const limit = await checkEmailLimit(request, 'contact')
  if (limit.limited) return limit.response

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  try {
    await sendMail({
      to: 'hey@looproasters.com',
      subject: `Contacto: ${data.name}${data.roastery ? ` (${data.roastery})` : ''}`,
      html: contactFormEmail({
        name: data.name,
        email: data.email,
        roastery: data.roastery,
        message: data.message,
      }),
    })
    const response = NextResponse.json({ ok: true })
    setEmailLimitCookie(response, 'contact')
    return response
  } catch (err) {
    console.error('Error sending contact email:', err)
    return NextResponse.json(
      { error: '¡Ups! No pudimos enviar tu mensaje en este momento. Por favor, intentá nuevamente en unos instantes.' },
      { status: 500 }
    )
  }
}

