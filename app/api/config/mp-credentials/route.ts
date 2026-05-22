import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgForUser } from '@/lib/org'
import { z } from 'zod'
import { parseBody } from '@/lib/api'

const mpCredentialsSchema = z.object({
  mp_access_token: z.string().min(1),
  mp_webhook_secret: z.string().min(1),
})

export async function PUT(request: NextRequest) {
  const { data, error } = await parseBody(request, mpCredentialsSchema)
  if (error) return error

  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  await admin.from('organizations').update(data).eq('id', org.id)
  return NextResponse.json({ ok: true })
}

export async function GET() {
  const supabase = await createClient()
  const org = await getOrgForUser(supabase)
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Devolver solo si tienen valores seteados (no exponer los tokens)
  return NextResponse.json({
    has_mp_access_token: !!org.mp_access_token,
    has_mp_webhook_secret: !!org.mp_webhook_secret,
    webhook_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/mercadopago/${org.slug}`,
  })
}
