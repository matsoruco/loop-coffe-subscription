import { NextResponse } from 'next/server'
import { z } from 'zod'

type ParseResult<T> =
  | { data: T; error: null }
  | { data: null; error: NextResponse }

export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>
): Promise<ParseResult<T>> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return { data: null, error: NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }
  }

  const result = schema.safeParse(raw)
  if (!result.success) {
    const message = result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    return { data: null, error: NextResponse.json({ error: message }, { status: 400 }) }
  }

  return { data: result.data, error: null }
}
