interface CreatePreapprovalInput {
  reason: string
  amount: number
  payerEmail: string
  startDate?: Date
}

export async function createPreapproval(input: CreatePreapprovalInput) {
  const accessToken = process.env.MP_ACCESS_TOKEN
  const backUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

  if (!accessToken) {
    return {
      id: `mp_dev_${Date.now().toString(36)}`,
      init_point: `https://mpago.la/dev/${Date.now().toString(36)}`,
    }
  }

  const autoRecurring: Record<string, unknown> = {
    frequency: 1,
    frequency_type: 'months',
    transaction_amount: input.amount,
    currency_id: 'ARS',
  }
  if (input.startDate) {
    autoRecurring.start_date = input.startDate.toISOString()
  }

  const response = await fetch('https://api.mercadopago.com/preapproval', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      reason: input.reason,
      auto_recurring: autoRecurring,
      payer_email: input.payerEmail,
      back_url: backUrl,
      status: 'pending',
    }),
  })

  if (!response.ok) {
    throw new Error(`MercadoPago preapproval error: ${response.status}`)
  }

  return response.json()
}

export async function fetchPreapproval(id: string) {
  const response = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
  })
  if (!response.ok) throw new Error('MercadoPago preapproval lookup failed')
  return response.json()
}

export async function fetchAuthorizedPayment(id: string) {
  const response = await fetch(`https://api.mercadopago.com/authorized_payments/${id}`, {
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
  })
  if (!response.ok) throw new Error('MercadoPago authorized payment lookup failed')
  return response.json()
}

export async function updatePreapproval(id: string, status: 'paused' | 'authorized' | 'cancelled') {
  const accessToken = process.env.MP_ACCESS_TOKEN
  if (!accessToken) return // skip in dev
  const response = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ status }),
  })
  if (!response.ok) throw new Error(`MercadoPago updatePreapproval error: ${response.status}`)
  return response.json()
}
