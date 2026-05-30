import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { hasSupabaseEnv } from './config'
import { RESERVED_SLUGS } from '@/lib/reserved-slugs'

export async function updateSession(request: NextRequest) {
  if (!hasSupabaseEnv()) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  const publicPaths = new Set(['/', '/login', '/signup', '/demo', '/pending', '/change-password', '/forgot-password', '/reset-password', '/signup/confirm', '/team/accept', '/terminos', '/privacidad', '/contacto', '/faq', '/auth/callback'])
  const isAdminRoute = pathname.startsWith('/admin') || pathname.startsWith('/api/admin')

  const isStaticFile = /\.(png|jpg|jpeg|gif|svg|ico|webp|woff2?|json)$/i.test(pathname)

  // Rutas públicas de suscripción: /[slug] y /[slug]/[subpath]
  // Si el primer segmento no está en los slugs reservados del app, es una página pública de negocio.
  const firstSegment = pathname.split('/')[1] ?? ''
  const isPublicBusinessPage = firstSegment !== '' && !RESERVED_SLUGS.has(firstSegment)

  if (!user && !publicPaths.has(pathname) && !isPublicBusinessPage && !pathname.startsWith('/demo') && !pathname.startsWith('/api/') && !pathname.startsWith('/opengraph-image') && !pathname.startsWith('/icon') && !isStaticFile) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Si no hay sesión y pegan a /api/admin/* devolvemos 401 explícito.
  if (!user && pathname.startsWith('/api/admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (user && (pathname === '/login' || pathname === '/signup')) {
    // Si ya está logueado, lo mandamos al destino correcto.
    // El page del login también lo hace, pero esto cubre el caso de visita directa.
    const { data: pa } = await supabase
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()
    return NextResponse.redirect(new URL(pa ? '/admin' : '/dashboard', request.url))
  }

  // Las rutas de /admin son chequeadas por cada page/endpoint con isPlatformAdmin/requireSuperAdmin.
  // Acá no validamos rol — sólo aseguramos que haya sesión Supabase.
  if (isAdminRoute) {
    return supabaseResponse
  }

  // Chequeos de org status / password change sólo para usuarios de negocios.
  if (user && !pathname.startsWith('/api/') && !publicPaths.has(pathname)) {
    const { data: memberData } = await supabase
      .from('org_members')
      .select('force_password_change, organizations(status)')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle()

    if (memberData) {
      const org = memberData.organizations as unknown as { status: string } | null

      if (memberData.force_password_change && pathname !== '/change-password') {
        return NextResponse.redirect(new URL('/change-password', request.url))
      }

      if (org?.status === 'pending' && pathname !== '/pending') {
        return NextResponse.redirect(new URL('/pending', request.url))
      }
    }
  }

  return supabaseResponse
}
