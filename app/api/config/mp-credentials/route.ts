import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'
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
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const org = membership.org

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  await admin.from('organizations').update(data).eq('id', org.id)
  await logAudit(admin, {
    orgId: org.id,
    userId: membership.userId,
    userEmail: membership.userEmail,
    action: 'config.updated',
    entityType: 'mp_credentials',
    entityId: org.id,
    metadata: { fields_updated: Object.keys(data) },
  })
  return NextResponse.json({ ok: true })
}

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  const org = membership?.org ?? null
  if (!org) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Devolver solo si tienen valores seteados (no exponer los tokens)
  return NextResponse.json({
    has_mp_access_token: !!org.mp_access_token,
    has_mp_webhook_secret: !!org.mp_webhook_secret,
    webhook_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/mercadopago/${org.slug}`,
  })
}
