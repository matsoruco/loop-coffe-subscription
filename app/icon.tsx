import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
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
        }}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
          <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
          <path d="M7 15 Q 12 21 17 15" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
