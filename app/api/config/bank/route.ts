import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parseBody } from '@/lib/api'
import { bankConfigSchema } from '@/lib/validations'

export async function GET() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('bank_config')
    .select('*')
    .limit(1)
    .maybeSingle()

  return NextResponse.json({ bank: data })
}

export async function PUT(request: NextRequest) {
  const { data, error } = await parseBody(request, bankConfigSchema)
  if (error) return error
  const { nombre_cuenta, numero_cuenta, cbu, cuit } = data

  const supabase = await createClient()

  // Check if a config already exists
  const { data: existing } = await supabase
    .from('bank_config')
    .select('id')
    .limit(1)
    .maybeSingle()

  if (existing) {
    const { data, error } = await supabase
      .from('bank_config')
      .update({ nombre_cuenta, numero_cuenta, cbu, cuit, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ bank: data })
  } else {
    const { data, error } = await supabase
      .from('bank_config')
      .insert({ nombre_cuenta, numero_cuenta, cbu, cuit })
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ bank: data })
  }
}
