import Link from 'next/link'
import { IconAlertCircle, IconClock } from '@tabler/icons-react'

interface AlertBannerProps {
  count: number
  names: string
  resolveHref: string
  variant?: 'danger' | 'warning'
  label?: string
}

export default function AlertBanner({ count, names, resolveHref, variant = 'danger', label }: AlertBannerProps) {
  if (count === 0) return null

  const isDanger = variant === 'danger'
  const defaultLabel = isDanger
    ? (count === 1 ? '1 pago fallido' : `${count} pagos fallidos`)
    : (count === 1 ? '1 cobro en los próximos 3 días' : `${count} cobros en los próximos 3 días`)

  return (
    <div className={`alert-banner fade-in ${variant === 'warning' ? 'alert-warning' : ''}`}>
      <div className="icon">{isDanger ? <IconAlertCircle size={20} /> : <IconClock size={20} />}</div>
      <div className="alert-text">
        <strong>{label ?? defaultLabel}</strong>
        <small>{names}</small>
      </div>
      <Link href={resolveHref} className={`btn btn-sm ${isDanger ? 'danger' : 'warning'}`}>
        {isDanger ? 'Resolver' : 'Ver'}
      </Link>
    </div>
  )
}
