import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const COOKIE_NAME = 'admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8 // 8 horas

interface SessionPayload {
  email: string
  iat: number
  exp: number
}

function getSecret(): string {
  const s = process.env.SUPER_ADMIN_COOKIE_SECRET
  if (!s || s.length < 16) {
    throw new Error('SUPER_ADMIN_COOKIE_SECRET no está configurado (mínimo 16 caracteres).')
  }
  return s
}

function b64url(buf: Buffer | string): string {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf, 'utf8')
  return b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(s: string): Buffer {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4))
  return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64')
}

function sign(payload: SessionPayload): string {
  const body = b64url(JSON.stringify(payload))
  const mac = b64url(createHmac('sha256', getSecret()).update(body).digest())
  return `${body}.${mac}`
}

export function signSession(email: string): string {
  const now = Math.floor(Date.now() / 1000)
  return sign({ email, iat: now, exp: now + SESSION_TTL_SECONDS })
}

export function verifySession(cookieValue: string | undefined): { email: string } | null {
  if (!cookieValue || !cookieValue.includes('.')) return null
  const [body, mac] = cookieValue.split('.')
  let expected: string
  try {
    expected = b64url(createHmac('sha256', getSecret()).update(body).digest())
  } catch {
    return null
  }
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null

  let payload: SessionPayload
  try {
    payload = JSON.parse(b64urlDecode(body).toString('utf8'))
  } catch {
    return null
  }
  if (!payload?.email || typeof payload.exp !== 'number') return null
  if (Math.floor(Date.now() / 1000) > payload.exp) return null
  return { email: payload.email }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const jar = await cookies()
  return verifySession(jar.get(COOKIE_NAME)?.value)
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const jar = await cookies()
  const isHttps = (process.env.NEXT_PUBLIC_BASE_URL ?? '').startsWith('https://')
  jar.set(COOKIE_NAME, signSession(email), {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearAdminSessionCookie(): Promise<void> {
  const jar = await cookies()
  jar.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 })
}

export async function requireSuperAdmin(): Promise<
  | { ok: true; email: string }
  | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession()
  if (!session) {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  const expected = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
  if (!expected || session.email.toLowerCase() !== expected) {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  return { ok: true, email: session.email }
}
