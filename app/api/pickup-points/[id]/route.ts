import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { pickupPointUpdateSchema } from '@/lib/validations'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { data: body, error: validationError } = await parseBody(request, pickupPointUpdateSchema)
  if (validationError) return validationError
  const { name, phone, hours, address, active } = body

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  const { data, error } = await supabase
    .from('pickup_points')
    .update({ name, phone: phone || null, hours: hours || null, address, active })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ point: data })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })
  await supabase.from('pickup_points').update({ active: false }).eq('id', id)
  return NextResponse.json({ ok: true })
}
