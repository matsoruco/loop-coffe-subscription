import TopBar from '@/components/TopBar'

export default function DemoConfiguracionPage() {
  return (
    <>
      <TopBar title="Configuración" subtitle="Ajustes del negocio" />
      <div className="content">
        <div className="module-card" style={{ marginBottom: 16 }}>
          <div className="module-sub" style={{ marginBottom: 12, fontWeight: 600, fontSize: 13 }}>Negocio</div>
          <div className="module-row">
            <span className="module-sub">Nombre</span>
            <span>Café Demo</span>
          </div>
          <div className="module-row">
            <span className="module-sub">Email de contacto</span>
            <span>hola@cafedemo.com</span>
          </div>
          <div className="module-row">
            <span className="module-sub">Teléfono</span>
            <span>351 555 0000</span>
          </div>
          <div className="module-row">
            <span className="module-sub">Dirección</span>
            <span>Av. Colón 1000, Córdoba</span>
          </div>
        </div>

        <div className="module-card" style={{ marginBottom: 16 }}>
          <div className="module-sub" style={{ marginBottom: 12, fontWeight: 600, fontSize: 13 }}>Planes activos</div>
          {[
            { nombre: '250g · Espresso · Mensual', precio: '$5.500' },
            { nombre: '500g · Espresso · Mensual', precio: '$8.500' },
            { nombre: '1kg · Grano · Mensual', precio: '$14.000' },
          ].map(p => (
            <div key={p.nombre} className="module-row">
              <span>{p.nombre}</span>
              <strong>{p.precio}</strong>
            </div>
          ))}
        </div>

        <div className="module-card">
          <div className="module-sub" style={{ marginBottom: 12, fontWeight: 600, fontSize: 13 }}>Equipo</div>
          {[
            { email: 'admin@cafedemo.com', rol: 'Admin' },
            { email: 'operario@cafedemo.com', rol: 'Usuario' },
          ].map(u => (
            <div key={u.email} className="module-row">
              <span>{u.email}</span>
              <span className="module-sub">{u.rol}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
