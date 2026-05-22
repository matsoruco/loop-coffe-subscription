import {
  IconLayoutDashboard,
  IconUsers,
  IconTruck,
  IconFlame,
  IconCreditCard,
  IconChartBar,
  IconShieldCheck,
  IconSettings,
  IconBellRinging,
  IconClockHour4,
} from '@tabler/icons-react'

const s: Record<string, React.CSSProperties> = {
  root: { display: 'grid', gridTemplateColumns: '164px 1fr', background: '#FAF8F2', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', fontSize: '12px', lineHeight: 1.4, color: '#1A237E', overflow: 'hidden' },
  sidebar: { background: '#FFFFFF', borderRight: '1px solid rgba(26,35,126,0.10)', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: '1px' },
  brand: { display: 'flex', alignItems: 'center', gap: '7px', padding: '2px 6px 10px', borderBottom: '1px solid rgba(26,35,126,0.10)', marginBottom: '8px' },
  brandMark: { width: '22px', height: '22px', borderRadius: '5px', background: '#FFFFFF', color: '#2E3DAE', border: '1px solid rgba(26,35,126,0.18)', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 700, fontStyle: 'italic', fontFamily: 'var(--font-script), "Brush Script MT", cursive', lineHeight: 1, flexShrink: 0 },
  brandName: { fontSize: '10px', fontWeight: 600, color: '#1A237E', letterSpacing: '-0.01em' },
  brandSub: { display: 'block', fontSize: '7.5px', textTransform: 'uppercase', letterSpacing: '0.10em', color: '#8590B0', marginTop: '1px', fontFamily: 'monospace' },
  navSection: { fontSize: '7.5px', color: '#8590B0', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '8px 8px 4px', fontFamily: 'monospace' },
  navItem: { display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 8px', borderRadius: '3px', fontSize: '10px', color: '#4A5680', fontWeight: 500, position: 'relative' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 8px', borderRadius: '3px', fontSize: '10px', color: '#1A237E', background: '#F4F1E7', fontWeight: 500, position: 'relative' },
  navActivePip: { position: 'absolute', left: '-8px', top: '4px', bottom: '4px', width: '2px', background: '#2E3DAE', borderRadius: '0 2px 2px 0' },
  navIcon: { width: '12px', height: '12px', color: '#8590B0', flexShrink: 0, display: 'inline-flex' },
  navIconActive: { width: '12px', height: '12px', color: '#2E3DAE', flexShrink: 0, display: 'inline-flex' },
  main: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  topbar: { padding: '9px 14px', borderBottom: '1px solid rgba(26,35,126,0.10)', background: '#FAF8F2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' },
  topbarTitle: { fontSize: '13px', fontWeight: 600, color: '#1A237E', letterSpacing: '-0.02em', margin: 0 },
  topbarSub: { fontSize: '8px', color: '#8590B0', marginTop: '1px' },
  btnPrimary: { background: '#2E3DAE', color: '#FAF8F2', padding: '5px 9px', borderRadius: '3px', fontSize: '9px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px', border: 'none', whiteSpace: 'nowrap' },
  content: { padding: '10px 14px', overflow: 'hidden' },
  alertWarning: { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 9px', background: 'linear-gradient(90deg,rgba(184,134,11,0.10) 0%,rgba(184,134,11,0.02) 100%)', border: '1px solid rgba(184,134,11,0.22)', borderRadius: '5px', marginBottom: '8px' },
  alertIcon: { width: '22px', height: '22px', borderRadius: '5px', background: 'rgba(184,134,11,0.15)', color: '#B8860B', display: 'grid', placeItems: 'center', fontSize: '11px', flexShrink: 0 },
  alertText: { fontSize: '9px', color: '#4A5680' },
  alertStrong: { color: '#1A237E', fontWeight: 500, display: 'block', marginBottom: '1px' },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '6px', marginBottom: '9px' },
  metric: { background: '#FFFFFF', border: '1px solid rgba(26,35,126,0.10)', borderRadius: '5px', padding: '8px 9px' },
  metricLabel: { fontSize: '6.5px', color: '#8590B0', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'monospace', marginBottom: '3px' },
  metricVal: { fontSize: '13px', fontWeight: 600, color: '#1A237E', letterSpacing: '-0.025em' },
  metricSub: { fontSize: '7px', color: '#8590B0', marginTop: '2px' },
  table: { background: '#FFFFFF', border: '1px solid rgba(26,35,126,0.10)', borderRadius: '5px', overflow: 'hidden' },
  tableHead: { padding: '8px 10px', borderBottom: '1px solid rgba(26,35,126,0.10)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  tableHeadTitle: { fontSize: '9.5px', fontWeight: 600, color: '#1A237E' },
  tableHeadMeta: { fontSize: '8px', color: '#8590B0' },
  tableRow: { display: 'grid', gridTemplateColumns: '16px 1fr auto auto auto auto', alignItems: 'center', gap: '8px', padding: '7px 10px', borderBottom: '1px solid rgba(26,35,126,0.07)' },
  tableRowLast: { display: 'grid', gridTemplateColumns: '16px 1fr auto auto auto auto', alignItems: 'center', gap: '8px', padding: '7px 10px' },
  checkbox: { width: '13px', height: '13px', border: '1.5px solid rgba(26,35,126,0.22)', borderRadius: '3px', background: 'transparent' },
  rowName: { fontSize: '9.5px', fontWeight: 500, color: '#1A237E' },
  rowPhone: { fontSize: '8px', color: '#8590B0' },
  tag: { padding: '1px 5px', borderRadius: '3px', background: '#E8E2D2', fontSize: '8px', color: '#4A5680', display: 'inline-block' },
  rowAddr: { fontSize: '8.5px', color: '#4A5680' },
  rowDate: { fontSize: '8px', color: '#8590B0', fontFamily: 'monospace' },
  fichaBtn: { padding: '2px 7px', border: '1px solid rgba(26,35,126,0.18)', borderRadius: '3px', fontSize: '8px', color: '#4A5680', background: 'transparent' },
}

const NAV_ITEMS = [
  { label: 'Dashboard', Icon: IconLayoutDashboard, active: true },
  { label: 'Clientes', Icon: IconUsers, badge: '8' },
  { label: 'Envíos', Icon: IconTruck },
]
const NAV_MORE = [
  { label: 'Inventario', Icon: IconFlame },
  { label: 'Pagos', Icon: IconCreditCard },
  { label: 'Reportes', Icon: IconChartBar },
  { label: 'Auditoría', Icon: IconShieldCheck },
  { label: 'Configuración', Icon: IconSettings },
]

const METRICS = [
  { label: 'Suscriptores', value: '4', sub: 'activos este mes' },
  { label: 'Ingreso del mes', value: '$86.000', sub: 'suscripciones activas' },
  { label: 'Ingreso proyectado', value: '$116.000', sub: 'incluyendo pendientes' },
  { label: 'Envíos esta semana', value: '4', sub: 'próximos 7 días' },
  { label: 'Pagos fallidos', value: '0', sub: 'todo en orden' },
]

const ROWS = [
  { name: 'Juan Perez', phone: '1122334455', plan: '500g', grind: 'grano', addr: 'Av Falsa 123, Palermo', date: '18 may' },
  { name: 'Maria Gomez', phone: '5544332211', plan: '1kg', grind: 'filtro', addr: 'Calle Verdadera 456, Belgrano', date: '18 may' },
  { name: 'Lucas Soria', phone: '1198765432', plan: '250g', grind: 'espresso', addr: 'Thames 880, Villa Crespo', date: '23 may' },
  { name: 'Ana Torres', phone: '1567890123', plan: '500g', grind: 'filtro', addr: 'Corrientes 2100, Almagro', date: '23 may' },
]

export function DashboardPreview() {
  return (
    <div style={s.root}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.brand}>
          <div style={s.brandMark}>c</div>
          <div>
            <div style={s.brandName}>Café</div>
            <small style={s.brandSub}>backoffice</small>
          </div>
        </div>

        <div style={s.navSection}>Operaciones</div>
        {NAV_ITEMS.map(item => {
          const Icon = item.Icon
          return (
            <div key={item.label} style={item.active ? s.navItemActive : s.navItem}>
              {item.active && <div style={s.navActivePip} />}
              <span style={item.active ? s.navIconActive : s.navIcon}>
                <Icon size={12} stroke={2} />
              </span>
              <span>{item.label}</span>
              {item.badge && (
                <span style={{ marginLeft: 'auto', fontSize: '8px', background: '#E8E2D2', color: '#4A5680', padding: '1px 5px', borderRadius: '999px' }}>
                  {item.badge}
                </span>
              )}
            </div>
          )
        })}

        <div style={s.navSection}>Más</div>
        {NAV_MORE.map(({ label, Icon }) => (
          <div key={label} style={s.navItem}>
            <span style={s.navIcon}>
              <Icon size={12} stroke={2} />
            </span>
            <span>{label}</span>
          </div>
        ))}

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(26,35,126,0.10)', paddingTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#E8E2D2', color: '#4A5680', display: 'grid', placeItems: 'center', fontSize: '9px', fontWeight: 600 }}>N</div>
          <div>
            <div style={{ fontSize: '9.5px', fontWeight: 500, color: '#1A237E' }}>Admin</div>
            <div style={{ fontSize: '7.5px', color: '#8590B0' }}>Admin</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={s.main}>
        {/* Topbar */}
        <div style={s.topbar}>
          <div>
            <div style={s.topbarTitle}>Dashboard</div>
            <div style={s.topbarSub}>Vista general · lunes, 19 de mayo de 2026</div>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <div style={{ width: '22px', height: '22px', border: '1px solid rgba(26,35,126,0.18)', borderRadius: '3px', display: 'grid', placeItems: 'center', color: '#8590B0' }}>
              <IconBellRinging size={12} stroke={2} />
            </div>
            <div style={s.btnPrimary}>+ Nueva suscripción</div>
          </div>
        </div>

        {/* Content */}
        <div style={s.content}>
          {/* Warning alert */}
          <div style={s.alertWarning}>
            <div style={s.alertIcon}>
              <IconClockHour4 size={13} stroke={2} />
            </div>
            <div style={s.alertText}>
              <span style={s.alertStrong}>2 cobros en los próximos 3 días</span>
              Juan Perez, Juan Perez
            </div>
          </div>

          {/* Metrics */}
          <div style={s.metrics}>
            {METRICS.map(m => (
              <div key={m.label} style={s.metric}>
                <div style={s.metricLabel}>{m.label}</div>
                <div style={s.metricVal}>{m.value}</div>
                <div style={s.metricSub}>{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Checklist table */}
          <div style={s.table}>
            <div style={s.tableHead}>
              <div style={s.tableHeadTitle}>Envíos a preparar — 18 may 2026</div>
              <div style={s.tableHeadMeta}>0 / 4</div>
            </div>
            {ROWS.map((r, i) => (
              <div key={i} style={i < ROWS.length - 1 ? s.tableRow : s.tableRowLast}>
                <div style={s.checkbox} />
                <div>
                  <div style={s.rowName}>{r.name}</div>
                  <div style={s.rowPhone}>{r.phone}</div>
                </div>
                <div style={{ display: 'flex', gap: '3px' }}>
                  <span style={s.tag}>{r.plan}</span>
                  <span style={s.tag}>{r.grind}</span>
                </div>
                <div style={s.rowAddr}>{r.addr}</div>
                <div style={s.rowDate}>{r.date}</div>
                <div style={s.fichaBtn}>Ficha</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
