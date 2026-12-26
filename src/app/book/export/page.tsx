import { BookingPage } from '@/components/pages/BookingPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/book/export', 'Book Export Transport', 'Request road transport for loaded export containers from your warehouse or stuffing point to the port or terminal.')

export default function Page() {
  return <BookingPage movement="export" title="Book export transport" text="Loading point to the port or terminal." />
}
