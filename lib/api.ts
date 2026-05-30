import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getOrgMembership, type OrgMembership } from '@/lib/org'

export interface OrgAuthContext<P = undefined> {
  membership: OrgMembership
  /** Cliente Supabase del usuario (respeta RLS). */
  supabase: SupabaseClient
  /** Cliente admin (service role). */
  admin: SupabaseClient
  /** Params de la ruta dinámica ya resueltos. */
  params: P
}

type OrgAuthHandler<P> = (
  request: NextRequest,
  ctx: OrgAuthContext<P>
) => Promise<NextResponse> | NextResponse

// Params por defecto para rutas sin segmento dinámico (Next los tipa como `{}`).
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type NoParams = {}

/**
 * Envuelve un route handler resolviendo el boilerplate común: cliente Supabase
 * del usuario, membership de la org (401 si falta) y admin client (503 si falta).
 * Inyecta `{ membership, supabase, admin, params }` al handler.
 */
export function withOrgAuth<P = NoParams>(handler: OrgAuthHandler<P>) {
  return async (
    request: NextRequest,
    ctx: { params: Promise<P> }
  ): Promise<NextResponse> => {
    const supabase = await createClient()
    const membership = await getOrgMembership(supabase)
    if (!membership) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const admin = createAdminClient()
    if (!admin) return NextResponse.json({ error: 'DB not configured' }, { status: 503 })

    const params = (ctx?.params ? await ctx.params : undefined) as P
    return handler(request, { membership, supabase, admin, params })
  }
}

type ParseResult<T> =
  | { data: T; error: null }
  | { data: null; error: NextResponse }

export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>
): Promise<ParseResult<T>> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return { data: null, error: NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }
  }

  const result = schema.safeParse(raw)
  if (!result.success) {
    const message = result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    return { data: null, error: NextResponse.json({ error: message }, { status: 400 }) }
  }

  return { data: result.data, error: null }
}
