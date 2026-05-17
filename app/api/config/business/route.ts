import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  // Usar admin client para que funcione sin sesión (ej: página de login)
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('business_config')
    .select('business_name, logo_url, tagline')
    .limit(1)
    .maybeSingle()

  return NextResponse.json({ business: data })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { business_name, tagline, address, phone, contact_email, website, logo_url } = body

  if (!business_name) {
    return NextResponse.json({ error: 'El nombre del negocio es requerido' }, { status: 400 })
  }

  const supabase = await createClient()

  const { data: existing } = await supabase
    .from('business_config')
    .select('id')
    .limit(1)
    .maybeSingle()

  const payload = {
    business_name,
    tagline: tagline ?? null,
    address: address ?? null,
    phone: phone ?? null,
    contact_email: contact_email ?? null,
    website: website ?? null,
    logo_url: logo_url ?? null,
    updated_at: new Date().toISOString(),
  }

  if (existing) {
    const { data, error } = await supabase
      .from('business_config')
      .update(payload)
      .eq('id', existing.id)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ business: data })
  } else {
    const { data, error } = await supabase
      .from('business_config')
      .insert(payload)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ business: data })
  }
}
