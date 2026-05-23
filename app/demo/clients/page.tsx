import ClientsClient from '@/app/clients/ClientsClient'
import { demoClients } from '@/lib/demo-data'

export default function DemoClientsPage() {
  return (
    <ClientsClient
      clients={demoClients}
      initialStatus="todos"
      basePath="/demo/clients"
      newSubscriptionHref="/demo/clients/new"
    />
  )
}
