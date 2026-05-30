import { NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { z } from 'zod'
import { RESERVED_SLUGS } from '@/lib/reserved-slugs'

const schema = z.object({
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Solo letras minúsculas, números y guiones')
    .refine(v => !RESERVED_SLUGS.has(v), 'Ese nombre no está disponible'),
})

export const PATCH = withOrgAuth(async (request, { membership, admin }) => {
  if (membership.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  // Verificar que no esté tomado por otra org
  const { data: existing } = await admin
    .from('organizations')
    .select('id')
    .eq('slug', data.slug)
    .neq('id', membership.org.id)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ error: 'Ese nombre ya está en uso. Elegí otro.' }, { status: 409 })
  }

  const { error: updateError } = await admin
    .from('organizations')
    .update({ slug: data.slug })
    .eq('id', membership.org.id)

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, slug: data.slug })
})
