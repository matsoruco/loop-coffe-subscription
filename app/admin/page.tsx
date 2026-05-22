import { redirect } from 'next/navigation'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { isPlatformAdmin } from '@/lib/admin-session'
import AdminClient from './AdminClient'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const allowed = await isPlatformAdmin(user.id)
  if (!allowed) redirect('/dashboard')

  return <AdminClient email={user.email ?? ''} />
}
