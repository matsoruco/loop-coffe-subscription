'use client'

import { useEffect } from 'react'

interface ModalProps {
  onClose: () => void
  children: React.ReactNode
  /** Ancho máximo del modal en px. */
  maxWidth?: number
  style?: React.CSSProperties
}

/**
 * Shell reutilizable de modal: backdrop, cierre por click afuera, cierre con
 * Escape y stopPropagation del contenido. El contenido (head/body/foot) lo
 * provee cada caller con las clases `modal-head`/`modal-body`/`modal-foot`.
 */
export default function Modal({ onClose, children, maxWidth, style }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        style={{ ...(maxWidth ? { maxWidth } : {}), ...style }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
