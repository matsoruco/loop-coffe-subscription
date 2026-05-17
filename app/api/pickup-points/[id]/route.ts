import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { name, phone, hours, address, active } = await request.json()

  const supabase = createAdminClient()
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
  await supabase.from('pickup_points').update({ active: false }).eq('id', id)
  return NextResponse.json({ ok: true })
}
