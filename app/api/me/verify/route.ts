import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) {
    return NextResponse.json({ isMember: false }, { status: 401 })
  }
  return NextResponse.json({ isMember: true, orgId: membership.org.id })
}
