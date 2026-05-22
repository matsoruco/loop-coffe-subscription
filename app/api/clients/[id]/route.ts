import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseBody } from '@/lib/api'
import { clientUpdateSchema } from '@/lib/validations'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { data: update, error } = await parseBody(request, clientUpdateSchema)
  if (error) return error

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ client: { id, ...update } })
  const { data: client, error: dbError } = await supabase
    .from('clients')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 })
  return NextResponse.json({ client })
}
