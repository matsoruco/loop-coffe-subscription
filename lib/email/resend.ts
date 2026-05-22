import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export const FROM = process.env.RESEND_FROM ?? 'no-reply@looproasters.com'

export async function sendMail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  const { error } = await resend.emails.send({ from: FROM, to, subject, html })
  if (error) throw new Error(`Resend error: ${error.message}`)
}
