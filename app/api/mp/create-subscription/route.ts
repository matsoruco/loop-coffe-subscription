import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createPreapproval } from '@/lib/mercadopago'
import { firstOfNextMonth } from '@/lib/helpers'

export async function POST(request: NextRequest) {
  const { client_id, subscription_id } = await request.json()

  if (!client_id || !subscription_id) {
    return NextResponse.json({ error: 'client_id and subscription_id required' }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Fetch subscription + client
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('*, clients(*)')
    .eq('id', subscription_id)
    .single()

  if (!sub) {
    return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
  }

  const client = sub.clients

  // If we already have a link, return it
  if (sub.mp_link) {
    return NextResponse.json({ mp_link: sub.mp_link })
  }

  try {
    const grindLabel: Record<string, string> = {
      grano: 'En grano', espresso: 'Espresso', filtro: 'Filtro',
      aeropress: 'Aeropress', prensa: 'Prensa francesa',
    }

    const now = new Date()
    const startDate = sub.start_mode === 'batch' ? firstOfNextMonth(now) : undefined

    const mpData = await createPreapproval({
      reason: `Suscripción - ${sub.weight} ${grindLabel[sub.grind_type] ?? sub.grind_type}`,
      amount: sub.price,
      payerEmail: client.email,
      startDate,
    })
    const mp_link = mpData.init_point
    const mp_preapproval_id = mpData.id

    await supabase
      .from('subscriptions')
      .update({ mp_link, mp_preapproval_id })
      .eq('id', subscription_id)

    return NextResponse.json({ mp_link })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
