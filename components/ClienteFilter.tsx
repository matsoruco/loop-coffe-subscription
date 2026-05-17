interface FilterItem {
  id: string
  label: string
  count?: number
}

interface ClienteFilterProps {
  items: FilterItem[]
  active: string
  onChange: (id: string) => void
}

export default function ClienteFilter({ items, active, onChange }: ClienteFilterProps) {
  return (
    <div className="filter-chips" style={{ marginBottom: 24 }}>
      {items.map(item => (
        <button
          key={item.id}
          className={`filter-chip ${active === item.id ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          {item.label}
          {typeof item.count === 'number' && <span style={{ marginLeft: 6, opacity: 0.6, fontSize: 11 }}>{item.count}</span>}
        </button>
      ))}
    </div>
  )
}
