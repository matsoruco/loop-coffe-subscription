import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin-session'
import AdminClient from './AdminClient'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')

  const expected = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
  if (!expected || session.email.toLowerCase() !== expected) {
    redirect('/admin/login')
  }

  return <AdminClient email={session.email} />
}
