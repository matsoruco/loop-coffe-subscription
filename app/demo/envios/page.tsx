import EnviosClient from '@/app/envios/EnviosClient'
import { demoPendingShipments, demoInTransitShipments, demoDeliveredShipments } from '@/lib/demo-data'

export default function DemoEnviosPage() {
  return (
    <EnviosClient
      pendingShipments={demoPendingShipments}
      inTransitShipments={demoInTransitShipments}
      deliveredShipments={demoDeliveredShipments}
    />
  )
}
