import { NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { z } from 'zod'
import { RESERVED_SUBPATHS } from '@/lib/reserved-slugs'

const schema = z.object({
  enabled: z.boolean(),
  path: z.string().min(2).max(30).regex(/^[a-z0-9-]+$/).refine(v => !RESERVED_SUBPATHS.has(v), 'Path reservado').nullable(),
})

export const PATCH = withOrgAuth(async (request, { membership, admin }) => {
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, schema)
  if (error) return error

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
})
