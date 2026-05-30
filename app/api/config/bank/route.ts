import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'
import { parseBody } from '@/lib/api'
import { bankConfigSchema } from '@/lib/validations'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data } = await supabase
    .from('bank_config')
    .select('*')
    .eq('org_id', membership.org.id)
    .limit(1)
    .maybeSingle()

  return NextResponse.json({ bank: data })
}

export async function PUT(request: NextRequest) {
  const { data, error } = await parseBody(request, bankConfigSchema)
  if (error) return error
  const { nombre_cuenta, numero_cuenta, cbu, cuit } = data

  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Check if a config already exists for this org
  const { data: existing } = await supabase
    .from('bank_config')
    .select('id')
    .eq('org_id', membership.org.id)
    .limit(1)
    .maybeSingle()

  if (existing) {
    const { data, error } = await supabase
      .from('bank_config')
      .update({ nombre_cuenta, numero_cuenta, cbu, cuit, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
      .eq('org_id', membership.org.id)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ bank: data })
  } else {
    const { data, error } = await supabase
      .from('bank_config')
      .insert({ nombre_cuenta, numero_cuenta, cbu, cuit, org_id: membership.org.id })
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ bank: data })
  }
}
