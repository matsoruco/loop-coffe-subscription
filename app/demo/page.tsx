import DashboardClient from '@/app/dashboard/DashboardClient'
import {
  demoClients, demoWeekShipments, demoUpcomingPayments,
  demoUpcomingNext7, demoFailedWithDunning,
} from '@/lib/demo-data'

export default function DemoPage() {
  return (
    <DashboardClient
      clients={demoClients}
      weekShipments={demoWeekShipments}
      upcomingPayments={demoUpcomingPayments}
      upcomingNext7={demoUpcomingNext7}
      failedWithDunning={demoFailedWithDunning}
    />
  )
}
