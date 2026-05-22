import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { parseBody } from '@/lib/api'
import { z } from 'zod'

const schema = z.object({
  subscription_id: z.string().uuid(),
  channel: z.enum(['whatsapp', 'email']).default('whatsapp'),
})

export async function POST(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })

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
}
