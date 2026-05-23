import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { businessConfigSchema } from '@/lib/validations'
import { getOrgMembership } from '@/lib/org'
import { logAudit } from '@/lib/audit'

export async function GET() {
  // Si hay sesión, scopear por la org del usuario (multi-tenant)
  const userClient = await createClient()
  const membership = await getOrgMembership(userClient)
  const org = membership?.org ?? null

  if (org) {
    const { data } = await userClient
      .from('business_config')
      .select('business_name, logo_url, tagline')
      .eq('org_id', org.id)
      .maybeSingle()
    return NextResponse.json({ business: data })
  }

  // Sin sesión (ej: página de login) — admin client, primera fila disponible
  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ business: null })
  const { data } = await admin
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
  const membership = await getOrgMembership(supabase)
  const org = membership?.org ?? null

  if (!org) {
    return NextResponse.json({ error: 'No autorizado o no pertenece a una organización' }, { status: 401 })
  }

  const { data: existing } = await supabase
    .from('business_config')
    .select('id')
    .eq('org_id', org.id)
    .limit(1)
    .maybeSingle()

  const payload = {
    org_id: org.id,
    business_name: body.business_name,
    tagline: body.tagline ?? null,
    address: body.address ?? null,
    phone: body.phone ?? null,
    contact_email: body.contact_email ?? null,
    website: body.website ?? null,
    logo_url: body.logo_url ?? null,
    updated_at: new Date().toISOString(),
  }

  const admin = createAdminClient()

  if (existing) {
    const { data, error } = await supabase
      .from('business_config')
      .update(payload)
      .eq('id', existing.id)
      .eq('org_id', org.id)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (admin) await logAudit(admin, {
      orgId: org.id,
      userId: membership?.userId ?? null,
      userEmail: membership?.userEmail ?? null,
      action: 'config.updated',
      entityType: 'business_config',
      entityId: existing.id,
      metadata: { business_name: body.business_name },
    })
    return NextResponse.json({ business: data })
  } else {
    const { data, error } = await supabase
      .from('business_config')
      .insert(payload)
      .select('*')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (admin && data) await logAudit(admin, {
      orgId: org.id,
      userId: membership?.userId ?? null,
      userEmail: membership?.userEmail ?? null,
      action: 'config.updated',
      entityType: 'business_config',
      entityId: data.id,
      metadata: { business_name: body.business_name },
    })
    return NextResponse.json({ business: data })
  }
}
