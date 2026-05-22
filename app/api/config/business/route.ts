import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { businessConfigSchema } from '@/lib/validations'

export async function GET() {
  // Usar admin client para que funcione sin sesión (ej: página de login)
  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ business: null })
  const { data } = await supabase
    .from('business_config')
    .select('business_name, logo_url, tagline')
    .limit(1)
    .maybeSingle()

  return NextResponse.json({ business: data })
}

export async function PUT(request: NextRequest) {
  const { data: body, error } = await parseBody(request, businessConfigSchema)
  if (error) return error

  const supabase = await createClient()

  const { data: existing } = await supabase
    .from('business_config')
    .select('id')
    .limit(1)
    .maybeSingle()

  const payload = {
    business_name: body.business_name,
    tagline: body.tagline ?? null,
    address: body.address ?? null,
    phone: body.phone ?? null,
    contact_email: body.contact_email ?? null,
    website: body.website ?? null,
    logo_url: body.logo_url ?? null,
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
