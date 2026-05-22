import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership } from '@/lib/org'
import { parseBody } from '@/lib/api'
import { pickupPointSchema } from '@/lib/validations'

export async function GET() {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ points: [] })
  const { data } = await supabase
    .from('pickup_points')
    .select('*')
    .eq('org_id', membership.org.id)
    .eq('active', true)
    .order('name')
  return NextResponse.json({ points: data ?? [] })
}

export async function POST(request: NextRequest) {
  const userSupabase = await createClient()
  const membership = await getOrgMembership(userSupabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: body, error: validationError } = await parseBody(request, pickupPointSchema)
  if (validationError) return validationError

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ point: { id: 'demo', ...body, active: true } })
  const { data, error } = await supabase
    .from('pickup_points')
    .insert({ org_id: membership.org.id, name: body.name.trim(), phone: body.phone?.trim() || null, hours: body.hours?.trim() || null, address: body.address.trim(), active: true })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ point: data })
}
