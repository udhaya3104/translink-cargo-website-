import { LegalPage } from '@/components/pages/LegalPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/terms', 'Terms & Conditions', 'Terms for using the TRANSLINK CARGO website and its booking request forms.', { robots: { index: false, follow: true } })

export default function Page() {
  return (
    <LegalPage
      title="Terms & Conditions"
      sections={[
        { h: 'Requests, not confirmed bookings', p: ['Submitting a form sends a request. A reference number means the request was received. It does not reserve a vehicle, a container, a price or a delivery time.', 'Vehicle assignment, charges and schedule are confirmed separately.'] },
        { h: 'Your information', p: ['Please give accurate cargo, weight, location and contact details. Incorrect details can delay the review or make a movement impossible.', 'Tell us about anything that affects safe transport, such as hazardous or oversized cargo, in the instructions field.'] },
        { h: 'Availability', p: ['Container sizes and routes shown on this website are subject to operational availability. The map and route artwork is illustrative.'] },
        { h: 'External services', p: ['Empty container bookings and app stores are separate services with their own terms.'] },
        { h: 'Still to be confirmed', p: ['The contracting company, liability, cancellation, payment terms and governing law will be added here when these terms are approved.'] },
      ]}
    />
  )
}
