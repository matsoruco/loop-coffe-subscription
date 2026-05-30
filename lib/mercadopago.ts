const MP_API = 'https://api.mercadopago.com'
const MP_TIMEOUT_MS = 10_000

type MpFetchOptions = {
  method?: 'GET' | 'POST' | 'PUT'
  token: string | undefined
  body?: Record<string, unknown>
}

/**
 * Wrapper único para la API de MercadoPago: centraliza headers, timeout,
 * y el parseo/formato de errores. Lanza Error con el status y el cuerpo.
 */
async function mpFetch(path: string, { method = 'GET', token, body }: MpFetchOptions) {
  if (!token) throw new Error('MercadoPago access token no configurado')

  const response = await fetch(`${MP_API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(MP_TIMEOUT_MS),
  })

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}))
    throw new Error(`MercadoPago ${method} ${path} error: ${response.status} ${JSON.stringify(errBody)}`)
  }

  return response.json()
}

export async function createPreapprovalPlan(input: {
  reason: string
  amount: number
  accessToken: string
  backUrl: string
}): Promise<{ id: string; init_point: string }> {
  return mpFetch('/preapproval_plan', {
    method: 'POST',
    token: input.accessToken,
    body: {
      reason: input.reason,
      auto_recurring: {
        frequency: 1,
        frequency_type: 'months',
        transaction_amount: input.amount,
        currency_id: 'ARS',
      },
      back_url: input.backUrl,
      status: 'active',
    },
  })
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

  await mpFetch(`/preapproval_plan/${id}`, { method: 'PUT', token: accessToken, body })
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

  if (!accessToken) {
    return {
      id: `mp_dev_${Date.now().toString(36)}`,
      init_point: `https://mpago.la/dev/${Date.now().toString(36)}`,
    }
  }

  const backUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
  const autoRecurring: Record<string, unknown> = {
    frequency: 1,
    frequency_type: 'months',
    transaction_amount: input.amount,
    currency_id: 'ARS',
  }
  if (input.startDate) {
    autoRecurring.start_date = input.startDate.toISOString()
  }

  return mpFetch('/preapproval', {
    method: 'POST',
    token: accessToken,
    body: {
      reason: input.reason,
      auto_recurring: autoRecurring,
      payer_email: input.payerEmail,
      back_url: backUrl,
      status: 'pending',
    },
  })
}

export async function fetchPreapproval(id: string, accessToken?: string) {
  return mpFetch(`/preapproval/${id}`, { token: accessToken ?? process.env.MP_ACCESS_TOKEN })
}

export async function fetchAuthorizedPayment(id: string, accessToken?: string) {
  return mpFetch(`/authorized_payments/${id}`, { token: accessToken ?? process.env.MP_ACCESS_TOKEN })
}

export async function updatePreapprovalAmount(id: string, amount: number, accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  if (!token) return // skip in dev
  return mpFetch(`/preapproval/${id}`, {
    method: 'PUT',
    token,
    body: { auto_recurring: { transaction_amount: amount } },
  })
}

export async function updatePreapproval(id: string, status: 'paused' | 'authorized' | 'cancelled', accessToken?: string) {
  const token = accessToken ?? process.env.MP_ACCESS_TOKEN
  if (!token) return // skip in dev
  return mpFetch(`/preapproval/${id}`, { method: 'PUT', token, body: { status } })
}
