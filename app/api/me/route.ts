import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ userId: null, email: null }, { status: 401 })
  return NextResponse.json({
    userId: membership.userId,
    email: membership.userEmail,
    orgId: membership.org.id,
  })
}
