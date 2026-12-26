import { ServicePage } from '@/components/pages/ServicePage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/services/export', 'Export Container Transport', 'Request road transport for loaded export containers from your warehouse or stuffing point to the port or terminal.')

export default function Page() {
  return <ServicePage kind="export" />
}
