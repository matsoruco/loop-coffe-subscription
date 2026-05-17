interface BadgeProps {
  status: string
  label: string
}

export default function Badge({ status, label }: BadgeProps) {
  return <span className={`badge-pill ${status}`}>{label}</span>
}
