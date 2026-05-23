import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { parseBody } from '@/lib/api'
import { z } from 'zod'
import { RESERVED_SUBPATHS } from '@/lib/reserved-slugs'

const schema = z.object({
  enabled: z.boolean(),
  path: z.string().min(2).max(30).regex(/^[a-z0-9-]+$/).refine(v => !RESERVED_SUBPATHS.has(v), 'Path reservado').nullable(),
})

export async function PATCH(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Verificar que la org tenga MP configurado antes de habilitar
  if (data.enabled) {
    const { data: org } = await admin
      .from('organizations')
      .select('mp_access_token')
      .eq('id', membership.org.id)
      .maybeSingle()

    if (!org?.mp_access_token) {
      return NextResponse.json({ error: 'Configurá MercadoPago antes de habilitar la página pública.' }, { status: 400 })
    }
  }

  const { error: updateError } = await admin
    .from('business_config')
    .update({
      public_subscription_enabled: data.enabled,
      public_subscription_path: data.path,
    })
    .eq('org_id', membership.org.id)

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
