import { BookingPage } from '@/components/pages/BookingPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/book/import', 'Book Import Transport', 'Request road transport for loaded import containers from the port or terminal to your warehouse or delivery address.')

export default function Page() {
  return <BookingPage movement="import" title="Book import transport" text="Port or terminal to your delivery location." />
}
