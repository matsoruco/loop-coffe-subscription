import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { hasSupabaseEnv } from './config'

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

  const publicPaths = new Set(['/', '/login', '/signup', '/pending', '/change-password'])
  const isAdminRoute = pathname.startsWith('/admin') || pathname.startsWith('/api/admin')

  // El panel admin tiene su propio login basado en cookie firmada (lib/admin-session.ts).
  // No interfiere con la sesión Supabase de los negocios.
  if (isAdminRoute) {
    return supabaseResponse
  }

  if (!user && !publicPaths.has(pathname) && !pathname.startsWith('/api/') && !pathname.startsWith('/opengraph-image') && !pathname.startsWith('/icon')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // For authenticated users on app routes, check org status and password change
  if (user && !pathname.startsWith('/api/') && !publicPaths.has(pathname)) {
    const { data: memberData } = await supabase
      .from('org_members')
      .select('force_password_change, organizations(status)')
      .eq('user_id', user.id)
      .single()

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
