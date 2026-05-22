import Link from 'next/link'
import DemoSidebar from './DemoSidebar'
import DashboardClient from '@/app/dashboard/DashboardClient'
import {
  demoClients,
  demoWeekShipments,
  demoUpcomingPayments,
  demoUpcomingNext7,
  demoFailedWithDunning,
} from '@/lib/demo-data'
import { IconFlask } from '@tabler/icons-react'

export const metadata = { title: 'Demo – Loop Backoffice' }

export default function DemoPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Banner demo */}
      <div style={{
        background: 'var(--terracotta, #c0674b)',
        color: '#fff',
        fontSize: 13,
        fontWeight: 500,
        padding: '8px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        zIndex: 1000,
        flexShrink: 0,
      }}>
        <IconFlask size={15} />
        Modo demo — los datos son de ejemplo y las acciones no tienen efecto
        <Link
          href="/signup"
          style={{
            marginLeft: 12,
            background: 'rgba(255,255,255,0.2)',
            color: '#fff',
            padding: '3px 12px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          Crear cuenta →
        </Link>
      </div>

      <div className="app" style={{ flex: 1 }}>
        <DemoSidebar />
        <div className="main">
          <DashboardClient
            clients={demoClients}
            weekShipments={demoWeekShipments}
            upcomingPayments={demoUpcomingPayments}
            upcomingNext7={demoUpcomingNext7}
            failedWithDunning={demoFailedWithDunning}
          />
        </div>
      </div>
    </div>
  )
}
