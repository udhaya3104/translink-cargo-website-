import { ServicePage } from '@/components/pages/ServicePage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/services/import', 'Import Container Transport', 'Request road transport for loaded import containers from the port or terminal to your warehouse or delivery address.')

export default function Page() {
  return <ServicePage kind="import" />
}
