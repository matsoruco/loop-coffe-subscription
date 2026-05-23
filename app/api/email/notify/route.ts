import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'
import { sendMail } from '@/lib/email/resend'
import { shipmentNotificationEmail } from '@/lib/email/templates'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

  const { to, clientName, plan, tracking, carrier, pickupPointName } = body as {
    to: string
    clientName: string
    plan: string
    tracking?: string
    carrier?: string
    pickupPointName?: string
  }

  if (!to || !clientName || !plan) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    await sendMail({
      to,
      subject: '☕ Tu pedido está en camino',
      html: shipmentNotificationEmail({ clientName, plan, tracking, carrier, pickupPointName }),
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}
