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

/** 1 req / 5 min por IP/Sesión — para evitar abuso en envío de correos (contacto, forgot password, etc.) */
export async function checkEmailLimit(request: NextRequest, prefix: string): Promise<RateLimitResult> {
  // 1. Validar por cookie de sesión (funciona local y producción, 100% "por sesión")
  const cookieName = `rl_email_${prefix}`
  if (request.cookies.has(cookieName)) {
    return {
      limited: true,
      response: NextResponse.json(
        { error: '¡Ups! Ya enviaste una solicitud hace muy poco. Por favor, esperá 5 minutos antes de volver a intentar.' },
        { status: 429 }
      )
    }
  }

  // 2. Validar por IP con Upstash Redis si está configurado
  const upstash = await getUpstash()
  if (!upstash) return { limited: false }

  const { Ratelimit, redis } = upstash
  const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(1, '5 m'), prefix: `rl:email:${prefix}` })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const { success } = await limiter.limit(ip)

  if (!success) {
    return {
      limited: true,
      response: NextResponse.json(
        { error: '¡Ups! Ya enviaste una solicitud hace muy poco. Por favor, esperá 5 minutos antes de volver a intentar.' },
        { status: 429 }
      )
    }
  }
  return { limited: false }
}

/** Sliding window genérico por IP — para endpoints públicos sin auth. */
export async function checkPublicLimit(
  request: NextRequest,
  prefix: string,
  max: number,
  window: `${number} ${'ms' | 's' | 'm' | 'h' | 'd'}`
): Promise<RateLimitResult> {
  const upstash = await getUpstash()
  if (!upstash) return { limited: false }

  const { Ratelimit, redis } = upstash
  const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(max, window), prefix: `rl:pub:${prefix}` })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const { success } = await limiter.limit(ip)

  if (!success) return { limited: true, response: NextResponse.json({ error: 'Demasiados intentos. Esperá un momento.' }, { status: 429 }) }
  return { limited: false }
}

/**
 * Setea una cookie de rate limit por 5 minutos para la sesión actual.
 */
export function setEmailLimitCookie(response: NextResponse, prefix: string) {
  response.cookies.set(`rl_email_${prefix}`, 'true', {
    maxAge: 300, // 5 minutos en segundos
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
}

