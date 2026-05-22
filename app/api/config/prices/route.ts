import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { PRECIOS } from '@/lib/helpers'
import { parseBody } from '@/lib/api'
import { pricesUpdateSchema } from '@/lib/validations'

export async function GET() {
  const supabase = createAdminClient()
  if (!supabase) {
    return NextResponse.json({
      prices: Object.entries(PRECIOS).map(([weight, price]) => ({ weight, price })),
    })
  }
  const { data, error } = await supabase
    .from('plan_prices')
    .select('weight, price')

  if (error || !data || data.length === 0) {
    // Return hardcoded fallback
    return NextResponse.json({
      prices: Object.entries(PRECIOS).map(([weight, price]) => ({ weight, price })),
    })
  }

  return NextResponse.json({ prices: data })
}

export async function PUT(request: NextRequest) {
  const { data, error } = await parseBody(request, pricesUpdateSchema)
  if (error) return error

  const supabase = createAdminClient()
  if (!supabase) return NextResponse.json({ ok: true })

  for (const { weight, price } of data.prices) {
    await supabase
      .from('plan_prices')
      .upsert({ weight, price, updated_at: new Date().toISOString() }, { onConflict: 'weight' })

    // Update price on all non-cancelled subscriptions with this weight
    await supabase
      .from('subscriptions')
      .update({ price })
      .eq('weight', weight)
      .not('status', 'in', '("cancelled")')
  }

  return NextResponse.json({ ok: true })
}
