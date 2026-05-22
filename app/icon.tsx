import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default async function Icon() {
  const font = await readFile(join(process.cwd(), 'public/fonts/DancingScript-Bold.ttf'))

  return new ImageResponse(
    (
      <div
        style={{
          background: '#2E3DAE',
          width: '100%',
          height: '100%',
          borderRadius: 7,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          fontFamily: 'DancingScript',
          color: '#FFFFFF',
        }}
      >
        l
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'DancingScript', data: font, style: 'normal', weight: 700 }],
    }
  )
}
