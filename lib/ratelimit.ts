/**
 * Rate limiting con Upstash Redis.
 * Si UPSTASH_REDIS_REST_URL no está configurado, todas las funciones son no-op (dev/local).
 */

import { NextRequest, NextResponse } from 'next/server'

type RateLimitResult =
  | { limited: false }
  | { limited: true; response: NextResponse }

async function getUpstash() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  const { Ratelimit } = await import('@upstash/ratelimit')
  const { Redis } = await import('@upstash/redis')
  const redis = new Redis({ url, token })
  return { Ratelimit, redis }
}

/** 100 req/min por IP — para el webhook de MercadoPago */
export async function checkWebhookLimit(request: NextRequest): Promise<RateLimitResult> {
  const upstash = await getUpstash()
  if (!upstash) return { limited: false }

  const { Ratelimit, redis } = upstash
  const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(100, '1 m'), prefix: 'rl:webhook' })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const { success } = await limiter.limit(ip)

  if (!success) return { limited: true, response: NextResponse.json({ error: 'Too many requests' }, { status: 429 }) }
  return { limited: false }
}

/** 30 req/min por IP — para APIs internas autenticadas */
export async function checkApiLimit(request: NextRequest): Promise<RateLimitResult> {
  const upstash = await getUpstash()
  if (!upstash) return { limited: false }

  const { Ratelimit, redis } = upstash
  const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, '1 m'), prefix: 'rl:api' })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const { success } = await limiter.limit(ip)

  if (!success) return { limited: true, response: NextResponse.json({ error: 'Too many requests' }, { status: 429 }) }
  return { limited: false }
}
