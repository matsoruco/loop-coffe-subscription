import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ points: [] })
  const { data } = await supabase
    .from('pickup_points')
    .select('*')
    .eq('active', true)
    .order('name')
  return NextResponse.json({ points: data ?? [] })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { name, phone, hours, address } = body

  if (!name?.trim() || !address?.trim()) {
    return NextResponse.json({ error: 'name and address required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ point: { id: 'demo', name: name.trim(), phone: phone?.trim() || null, hours: hours?.trim() || null, address: address.trim(), active: true } })
  const { data, error } = await supabase
    .from('pickup_points')
    .insert({ name: name.trim(), phone: phone?.trim() || null, hours: hours?.trim() || null, address: address.trim(), active: true })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ point: data })
}
