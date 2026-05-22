import ReportesClient from '@/app/reportes/ReportesClient'
import { demoReportesKpis, demoReportesMonthly, demoPayments } from '@/lib/demo-data'

export default function DemoReportesPage() {
  return (
    <ReportesClient
      kpis={demoReportesKpis}
      monthly={demoReportesMonthly}
      payments={demoPayments}
    />
  )
}
