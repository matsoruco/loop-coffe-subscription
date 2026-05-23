import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=missing_code', origin))
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(new URL('/login?error=oauth_failed', origin))
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.redirect(new URL('/login?error=no_user', origin))
  }

  const admin = createAdminClient()
  if (!admin) {
    return NextResponse.redirect(new URL(next, origin))
  }

  const { data: pa } = await admin
    .from('platform_admins')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (pa) {
    return NextResponse.redirect(new URL('/admin', origin))
  }

  const { data: member } = await admin
    .from('org_members')
    .select('force_password_change, organizations(status)')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member) {
    await supabase.auth.signOut()
    return NextResponse.redirect(new URL('/login?error=no_access', origin))
  }

  const org = member.organizations as unknown as { status: string } | null
  if (member.force_password_change) {
    return NextResponse.redirect(new URL('/change-password', origin))
  }
  if (org?.status === 'pending') {
    return NextResponse.redirect(new URL('/pending', origin))
  }

  return NextResponse.redirect(new URL('/dashboard', origin))
}
