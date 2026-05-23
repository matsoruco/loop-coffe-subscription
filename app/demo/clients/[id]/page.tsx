import { notFound } from 'next/navigation'
import FichaClient from '@/app/clients/[id]/FichaClient'
import { demoClients, demoPayments, demoShipments } from '@/lib/demo-data'

export default async function DemoFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = demoClients.find(c => c.id === id)
  if (!client) notFound()

  const subIds = client.subscriptions.map(s => s.id)
  const payments = demoPayments.filter(p => subIds.includes(p.subscription_id))
  const shipments = demoShipments.filter(s => subIds.includes(s.subscription_id))

  return (
    <FichaClient
      client={client}
      payments={payments}
      shipments={shipments}
      backHref="/demo/clients"
    />
  )
}
