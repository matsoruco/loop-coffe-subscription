export async function createPreapprovalPlan(input: {
  reason: string
  amount: number
  accessToken: string
  backUrl: string
}): Promise<{ id: string; init_point: string }> {
  const response = await fetch('https://api.mercadopago.com/preapproval_plan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${input.accessToken}`,
    },
    body: JSON.stringify({
      reason: input.reason,
      auto_recurring: {
        frequency: 1,
        frequency_type: 'months',
        transaction_amount: input.amount,
        currency_id: 'ARS',
      },
      back_url: input.backUrl,
      status: 'active',
    }),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(`MercadoPago preapproval_plan error: ${response.status} ${JSON.stringify(body)}`)
  }

  return response.json()
}

export async function updatePreapprovalPlan(
  id: string,
  input: { reason?: string; amount?: number },
  accessToken: string
): Promise<void> {
  const body: Record<string, unknown> = {}
  if (input.reason) body.reason = input.reason
  if (input.amount !== undefined) {
    body.auto_recurring = { transaction_amount: input.amount }
  }

  const response = await fetch(`https://api.mercadopago.com/preapproval_plan/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(`MercadoPago updatePreapprovalPlan error: ${response.status} ${JSON.stringify(err)}`)
  }
}

interface CreatePreapprovalInput {
  reason: string
  amount: number
  payerEmail: string
  startDate?: Date
  accessToken?: string
}

export async function createPreapproval(input: CreatePreapprovalInput) {
  const accessToken = input.accessToken ?? process.env.MP_ACCESS_TOKEN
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
    const body = await response.json().catch(() => ({}))
    throw new Error(`MercadoPago preapproval error: ${response.status} ${JSON.stringify(body)}`)
  }

  return response.json()
}

export async function fetchPreapproval(id: string, accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  const response = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('MercadoPago preapproval lookup failed')
  return response.json()
}

export async function fetchAuthorizedPayment(id: string, accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  const response = await fetch(`https://api.mercadopago.com/authorized_payments/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('MercadoPago authorized payment lookup failed')
  return response.json()
}

export async function updatePreapprovalAmount(id: string, amount: number, accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  if (!token) return // skip in dev
  const response = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ auto_recurring: { transaction_amount: amount } }),
  })
  if (!response.ok) throw new Error(`MercadoPago updatePreapprovalAmount error: ${response.status}`)
  return response.json()
}

export async function updatePreapproval(id: string, status: 'paused' | 'authorized' | 'cancelled', accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  if (!token) return // skip in dev
  const response = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  })
  if (!response.ok) throw new Error(`MercadoPago updatePreapproval error: ${response.status}`)
  return response.json()
}
