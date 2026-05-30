/**
 * Rate limiting con Upstash Redis.
 * Si UPSTASH_REDIS_REST_URL no está configurado, todas las funciones son no-op (dev/local).
 */

import { NextRequest, NextResponse } from 'next/server'
import type { Ratelimit as RatelimitClass } from '@upstash/ratelimit'
import type { Redis as RedisClient } from '@upstash/redis'

type RateLimitResult =
  | { limited: false }
  | { limited: true; response: NextResponse }

type Window = `${number} ${'ms' | 's' | 'm' | 'h' | 'd'}`

type Upstash = { Ratelimit: typeof RatelimitClass; redis: RedisClient }

// Cliente Redis + módulo cacheados a nivel de módulo: se crean una sola vez
// (no en cada request). null = Upstash no configurado.
let upstashPromise: Promise<Upstash | null> | null = null

function getUpstash(): Promise<Upstash | null> {
  if (upstashPromise) return upstashPromise

  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) {
    upstashPromise = Promise.resolve(null)
    return upstashPromise
  }

  upstashPromise = (async () => {
    const { Ratelimit } = await import('@upstash/ratelimit')
    const { Redis } = await import('@upstash/redis')
    return { Ratelimit, redis: new Redis({ url, token }) }
  })()
  return upstashPromise
}

// Limiters cacheados por (prefix, max, window) para no instanciar uno por request.
const limiters = new Map<string, RatelimitClass>()

async function getLimiter(prefix: string, max: number, window: Window): Promise<RatelimitClass | null> {
  const upstash = await getUpstash()
  if (!upstash) return null

  const key = `${prefix}:${max}:${window}`
  let limiter = limiters.get(key)
  if (!limiter) {
    limiter = new upstash.Ratelimit({
      redis: upstash.redis,
      limiter: upstash.Ratelimit.slidingWindow(max, window),
      prefix,
    })
    limiters.set(key, limiter)
  }
  return limiter
}

function clientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
}

/** Sliding window por IP con mensaje configurable. No-op si Upstash no está configurado. */
async function runRateLimit(
  request: NextRequest,
  opts: { prefix: string; max: number; window: Window; message: string }
): Promise<RateLimitResult> {
  const limiter = await getLimiter(opts.prefix, opts.max, opts.window)
  if (!limiter) return { limited: false }

  const { success } = await limiter.limit(clientIp(request))
  if (!success) {
    return { limited: true, response: NextResponse.json({ error: opts.message }, { status: 429 }) }
  }
  return { limited: false }
}

const EMAIL_LIMIT_MSG = '¡Ups! Ya enviaste una solicitud hace muy poco. Por favor, esperá 5 minutos antes de volver a intentar.'

/** 100 req/min por IP — para el webhook de MercadoPago */
export function checkWebhookLimit(request: NextRequest): Promise<RateLimitResult> {
  return runRateLimit(request, { prefix: 'rl:webhook', max: 100, window: '1 m', message: 'Too many requests' })
}

/** 30 req/min por IP — para APIs internas autenticadas */
export function checkApiLimit(request: NextRequest): Promise<RateLimitResult> {
  return runRateLimit(request, { prefix: 'rl:api', max: 30, window: '1 m', message: 'Too many requests' })
}

/** 1 req / 5 min por IP/Sesión — para evitar abuso en envío de correos (contacto, forgot password, etc.) */
export async function checkEmailLimit(request: NextRequest, prefix: string): Promise<RateLimitResult> {
  // 1. Validar por cookie de sesión (funciona local y producción, 100% "por sesión")
  const cookieName = `rl_email_${prefix}`
  if (request.cookies.has(cookieName)) {
    return { limited: true, response: NextResponse.json({ error: EMAIL_LIMIT_MSG }, { status: 429 }) }
  }

  // 2. Validar por IP con Upstash Redis si está configurado
  return runRateLimit(request, { prefix: `rl:email:${prefix}`, max: 1, window: '5 m', message: EMAIL_LIMIT_MSG })
}

/** Sliding window genérico por IP — para endpoints públicos sin auth. */
export function checkPublicLimit(
  request: NextRequest,
  prefix: string,
  max: number,
  window: Window
): Promise<RateLimitResult> {
  return runRateLimit(request, { prefix: `rl:pub:${prefix}`, max, window, message: 'Demasiados intentos. Esperá un momento.' })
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
