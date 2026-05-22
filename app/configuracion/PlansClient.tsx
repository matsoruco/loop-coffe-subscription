'use client'

import { useState, useEffect } from 'react'
import { IconPlus, IconTrash, IconDeviceFloppy, IconCheck } from '@tabler/icons-react'
import Toast from '@/components/Toast'

interface Plan {
  id: string
  label: string
  price: number
  sort_order: number
  is_active: boolean
}

interface DraftPlan {
  id?: string
  label: string
  price: string
  sort_order: number
  isNew?: boolean
  saving?: boolean
}

export default function PlansClient() {
  const [plans, setPlans] = useState<DraftPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)

  useEffect(() => {
    fetch('/api/config/plans')
      .then(r => r.json())
      .then(({ plans: data }) => {
        if (Array.isArray(data)) {
          setPlans(data.map((p: Plan) => ({
            id: p.id,
            label: p.label,
            price: String(p.price),
            sort_order: p.sort_order,
          })))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function addPlan() {
    setPlans(prev => [
      ...prev,
      { label: '', price: '', sort_order: prev.length, isNew: true },
    ])
  }

  function updateField(index: number, field: 'label' | 'price', value: string) {
    setPlans(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p))
  }

  async function savePlan(index: number) {
    const plan = plans[index]
    const price = parseInt(plan.price.replace(/[^\d]/g, ''), 10)
    if (!plan.label.trim() || isNaN(price) || price <= 0) {
      setToast('Completá el nombre y precio del plan')
      return
    }

    setPlans(prev => prev.map((p, i) => i === index ? { ...p, saving: true } : p))

    try {
      if (plan.isNew || !plan.id) {
        // Crear nuevo plan
        const res = await fetch('/api/config/plans', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label: plan.label.trim(), price, sort_order: plan.sort_order }),
        })
        const data = await res.json()
        if (!res.ok || !data.plan) {
          throw new Error(data.error || 'Error al crear el plan')
        }
        setPlans(prev => prev.map((p, i) => i === index ? {
          id: data.plan.id,
          label: data.plan.label,
          price: String(data.plan.price),
          sort_order: data.plan.sort_order,
          saving: false,
        } : p))
        setToast('Plan creado')
      } else {
        // Actualizar plan existente
        const res = await fetch(`/api/config/plans/${plan.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label: plan.label.trim(), price, sort_order: plan.sort_order }),
        })
        const data = await res.json()
        if (!res.ok || !data.plan) {
          throw new Error(data.error || 'Error al actualizar el plan')
        }
        setPlans(prev => prev.map((p, i) => i === index ? {
          ...p,
          label: data.plan.label,
          price: String(data.plan.price),
          saving: false,
        } : p))
        setToast('Plan actualizado')
      }
    } catch (err: any) {
      console.error('Error al guardar plan:', err)
      setPlans(prev => prev.map((p, i) => i === index ? { ...p, saving: false } : p))
      const trace = 'tr-pl-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    }
  }

  async function deletePlan(index: number) {
    const plan = plans[index]

    if (plan.isNew || !plan.id) {
      // Solo eliminar de la lista local si es nuevo
      setPlans(prev => prev.filter((_, i) => i !== index))
      return
    }

    try {
      const res = await fetch(`/api/config/plans/${plan.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al eliminar el plan')
      }
      setPlans(prev => prev.filter((_, i) => i !== index))
      setToast('Plan eliminado')
    } catch (err: any) {
      console.error('Error al eliminar plan:', err)
      const trace = 'tr-pld-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    }
  }

  if (loading) {
    return <div style={{ padding: 20, color: 'var(--text-3)', fontSize: 14 }}>Cargando planes…</div>
  }

  return (
    <>
      <div className="card card-pad" style={{ maxWidth: 480 }}>
        <p className="section-title" style={{ marginBottom: 4 }}>Planes de suscripción</p>
        <p style={{ fontSize: 12.5, color: 'var(--text-3)', marginBottom: 18 }}>
          Podés tener cualquier cantidad de planes con nombre y precio personalizados.
        </p>

        {plans.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 12 }}>
            No hay planes configurados. Agregá uno para empezar.
          </p>
        )}

        {plans.map((plan, index) => (
          <div key={plan.id ?? `new-${index}`} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <input
              className="input"
              style={{ flex: '1 1 120px', minWidth: 80 }}
              placeholder="Nombre (ej: 500g)"
              value={plan.label}
              onChange={e => updateField(index, 'label', e.target.value)}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: '1 1 100px' }}>
              <span style={{ color: 'var(--text-2)', fontSize: 13 }}>$</span>
              <input
                className="input"
                style={{ flex: 1, minWidth: 70 }}
                placeholder="0"
                value={plan.price}
                onChange={e => updateField(index, 'price', e.target.value)}
              />
            </div>
            <button
              className="btn"
              style={{ padding: '6px 10px', flexShrink: 0 }}
              onClick={() => savePlan(index)}
              disabled={plan.saving}
              title="Guardar"
            >
              {plan.saving ? '…' : <IconCheck size={14} />}
            </button>
            <button
              className="btn ghost"
              style={{ padding: '6px 8px', flexShrink: 0, color: 'var(--text-3)' }}
              onClick={() => deletePlan(index)}
              title="Eliminar"
            >
              <IconTrash size={14} />
            </button>
          </div>
        ))}

        <button
          className="btn ghost"
          style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
          onClick={addPlan}
        >
          <IconPlus size={14} /> Agregar plan
        </button>

        <p style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 14, lineHeight: 1.5 }}>
          Los cambios de precio no afectan suscripciones activas de forma retroactiva.
        </p>
      </div>

      {toast && (
        <Toast
          message={typeof toast === 'string' ? toast : toast.message}
          type={typeof toast === 'string' ? 'success' : toast.type}
          traceId={typeof toast === 'string' ? undefined : toast.traceId}
          onDone={() => setToast(null)}
        />
      )}
    </>
  )
}
