'use client'

import { useEffect } from 'react'
import { IconCheck } from '@tabler/icons-react'

interface ToastProps {
  message: string
  onDone: () => void
}

export default function Toast({ message, onDone }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="toast">
      <IconCheck size={18} />
      {message}
    </div>
  )
}
