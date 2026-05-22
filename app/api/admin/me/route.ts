import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/admin-session'

export async function GET() {
  const auth = await requireSuperAdmin()
  if (!auth.ok) return auth.response
  return NextResponse.json({ email: auth.email })
}
