import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { z } from 'zod'
import { parseBody } from '@/lib/api'
import { setAdminSessionCookie } from '@/lib/admin-session'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// Rate limit en memoria: 5 intentos / 60s por IP
const WINDOW_MS = 60_000
const MAX_ATTEMPTS = 5
const attempts = new Map<string, number[]>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const list = (attempts.get(ip) ?? []).filter(t => now - t < WINDOW_MS)
  if (list.length >= MAX_ATTEMPTS) {
    attempts.set(ip, list)
    return false
  }
  list.push(now)
  attempts.set(ip, list)
  return true
}

function safeEq(a: string, b: string): boolean {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ba.length !== bb.length) {
    // Aún así corremos timingSafeEqual contra a para evitar shortcut
    timingSafeEqual(ba, Buffer.alloc(ba.length))
    return false
  }
  return timingSafeEqual(ba, bb)
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown'

  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Demasiados intentos. Esperá un minuto.' }, { status: 429 })
  }

  const { data, error } = await parseBody(request, schema)
  if (error) return error

  const expectedEmail = process.env.SUPER_ADMIN_EMAIL?.trim()
  const expectedPassword = process.env.SUPER_ADMIN_PASSWORD
  if (!expectedEmail || !expectedPassword) {
    return NextResponse.json({ error: 'Super admin no configurado' }, { status: 503 })
  }

  const emailOk = safeEq(data.email.trim().toLowerCase(), expectedEmail.toLowerCase())
  const passOk = safeEq(data.password, expectedPassword)
  if (!emailOk || !passOk) {
    return NextResponse.json({ error: 'Email o contraseña incorrectos' }, { status: 401 })
  }

  await setAdminSessionCookie(expectedEmail)
  return NextResponse.json({ ok: true })
}
