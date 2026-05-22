import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOrgMembership } from '@/lib/org'

export async function GET() {
  const supabase = await createClient()
  const membership = await getOrgMembership(supabase)
  if (!membership) return NextResponse.json({ role: null })
  return NextResponse.json({
    role: membership.role,
    forcePasswordChange: membership.forcePasswordChange,
    plan: membership.org.plan,
  })
}
