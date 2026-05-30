import { NextRequest, NextResponse } from 'next/server'
import { parseBody, withOrgAuth } from '@/lib/api'
import { z } from 'zod'

const schema = z.object({
  subscription_id: z.string().uuid(),
  channel: z.enum(['whatsapp', 'email']).default('whatsapp'),
})

export const POST = withOrgAuth(async (request: NextRequest, { membership, admin: supabase }) => {
  const { data, error } = await parseBody(request, schema)
  if (error) return error

  // Verificar que la suscripción pertenece a la org del usuario
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('id', data.subscription_id)
    .eq('org_id', membership.org.id)
    .single()

  if (!sub) return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })

  // Contar intentos anteriores para este ciclo
  const { count } = await supabase
    .from('dunning_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('subscription_id', data.subscription_id)

  const { data: attempt, error: dbError } = await supabase
    .from('dunning_attempts')
    .insert({
      subscription_id: data.subscription_id,
      channel: data.channel,
      attempt_number: (count ?? 0) + 1,
      result: 'sent',
    })
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 })
  return NextResponse.json({ ok: true, attempt })
})
