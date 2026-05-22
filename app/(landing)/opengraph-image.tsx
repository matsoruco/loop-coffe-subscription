import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'loop · Gestión de suscripciones de café'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const font = await readFile(join(process.cwd(), 'public/fonts/DancingScript-Bold.ttf'))

  return new ImageResponse(
    (
      <div
        style={{
          background: '#2E3DAE',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="72"
              height="72"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2E3DAE"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
              <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
              <path d="M7 15 Q 12 21 17 15" />
            </svg>
          </div>
          <span
            style={{
              fontSize: 72,
              fontFamily: 'DancingScript',
              color: '#FFFFFF',
              letterSpacing: '-2px',
            }}
          >
            loop
          </span>
        </div>
        <p
          style={{
            fontSize: 28,
            color: 'rgba(255,255,255,0.65)',
            margin: 0,
            letterSpacing: '-0.5px',
            fontFamily: 'sans-serif',
          }}
        >
          Gestión de suscripciones de café · Sin comisiones
        </p>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'DancingScript', data: font, style: 'normal', weight: 700 }],
    }
  )
}
