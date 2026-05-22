import InventarioClient from '@/app/inventario/InventarioClient'
import { demoLotes } from '@/lib/demo-data'

export default function DemoInventarioPage() {
  return <InventarioClient lotes={demoLotes} />
}
