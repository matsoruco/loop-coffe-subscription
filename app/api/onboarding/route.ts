import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { parseBody } from '@/lib/api'

const onboardingSchema = z.object({
  business_name: z.string().min(1).max(200),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, 'El slug solo puede tener letras minúsculas, números y guiones'),
})

export async function POST(request: NextRequest) {
  const { data, error } = await parseBody(request, onboardingSchema)
  if (error) return error

  // Verificar que el usuario está autenticado
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  console.log('[onboarding] user:', user?.id, 'userError:', userError?.message)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

  // Verificar que el usuario no tenga ya una org
  const { data: existingMembership } = await admin
    .from('org_members')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (existingMembership) {
    return NextResponse.json({ error: 'El usuario ya pertenece a una organización' }, { status: 409 })
  }

  // Crear la organización
  const { data: org, error: orgError } = await admin
    .from('organizations')
    .insert({ name: data.business_name, slug: data.slug, status: 'pending' })
    .select()
    .single()

  if (orgError) {
    if (orgError.code === '23505') {
      return NextResponse.json({ error: 'El slug ya está en uso. Elegí otro nombre.' }, { status: 409 })
    }
    return NextResponse.json({ error: orgError.message }, { status: 500 })
  }

  // Crear el org_member con rol admin
  const { error: memberError } = await admin
    .from('org_members')
    .insert({ org_id: org.id, user_id: user.id, role: 'admin' })

  if (memberError) {
    return NextResponse.json({ error: memberError.message }, { status: 500 })
  }

  // Crear business_config inicial
  await admin.from('business_config').insert({
    org_id: org.id,
    business_name: data.business_name,
  })

  return NextResponse.json({ org }, { status: 201 })
}

export async function GET() {
  // Endpoint para verificar si el usuario autenticado tiene una org
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ has_org: false })

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ has_org: true }) // dev sin vars

  const { data } = await admin
    .from('org_members')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  return NextResponse.json({ has_org: !!data })
}
