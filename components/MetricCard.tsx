import type { ReactNode } from 'react'

interface MetricCardProps {
  label: string
  icon: ReactNode
  value: ReactNode
  foot: string
  alert?: boolean
  down?: boolean
}

export default function MetricCard({ label, icon, value, foot, alert, down }: MetricCardProps) {
  return (
    <div className={`metric ${alert ? 'alert' : ''}`}>
      <div className="metric-label">{icon}{label}</div>
      <div className="metric-value">{value}</div>
      <div className={`metric-delta ${down ? 'down' : 'neutral'}`}>{foot}</div>
    </div>
  )
}
