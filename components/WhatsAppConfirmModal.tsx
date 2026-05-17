'use client'

import { useState } from 'react'
import { IconBrandWhatsapp, IconX, IconCheck } from '@tabler/icons-react'
import { whatsappUrl } from '@/lib/helpers'

interface Props {
  title: string
  clientName: string
  phone: string
  message: string
  onClose: () => void
}

export default function WhatsAppConfirmModal({ title, clientName, phone, message, onClose }: Props) {
  const [editedMsg, setEditedMsg] = useState(message)

  function send() {
    window.open(whatsappUrl(phone, editedMsg), '_blank', 'noopener,noreferrer')
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="spread">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--success-bg)', color: 'var(--success)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <IconCheck size={15} />
              </span>
              <h3 style={{ margin: 0 }}>{title}</h3>
            </div>
            <button className="btn ghost btn-icon" onClick={onClose}><IconX size={18} /></button>
          </div>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 8 }}>
            ¿Querés avisarle a <strong>{clientName.split(' ')[0]}</strong> por WhatsApp? Podés editar el mensaje:
          </p>
          <textarea
            className="textarea-input"
            rows={5}
            value={editedMsg}
            onChange={e => setEditedMsg(e.target.value)}
            style={{
              width: '100%',
              fontSize: 12.5,
              lineHeight: 1.5,
              resize: 'vertical',
            }}
          />
        </div>

        <div className="modal-foot">
          <button className="btn" onClick={onClose}>Omitir</button>
          <button className="btn whatsapp" onClick={send}>
            <IconBrandWhatsapp size={16} />
            Enviar a {clientName.split(' ')[0]}
          </button>
        </div>
      </div>
    </div>
  )
}
