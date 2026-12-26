'use client'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { Modal } from '@/components/ui/Modal'
import { track } from '@/lib/analytics'
import { routeSchema } from '@/lib/validation/enquiry'
import { Notice } from './Field'
import { SimpleForm } from './SimpleForm'

export default function RouteEnquiryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { loaded, route } = useSiteConfig()
  return (
    <Modal open={open} onClose={onClose} labelledBy="route-title" className="!max-w-[min(760px,calc(100vw-32px))]">
      <div className="p-6 sm:p-9">
        <h2 id="route-title" className="pr-12 text-[clamp(1.6rem,1.2rem+1.6vw,2.3rem)]">
          Check my route
        </h2>
        <p className="mt-2 mb-6 text-body">Share your locations and our team will confirm availability for this route.</p>
        <SimpleForm
          id="route"
          endpoint="/api/route-enquiry"
          schema={routeSchema as never}
          defaults={{ pickup: '', delivery: '', movement: '', name: '', mobile: '', company: '' }}
          available={!loaded || route}
          onSuccess={() => track('route_enquiry_success')}
          submit="Send Route Enquiry"
          done={
            <Notice tone="ok" title="Route enquiry received">
              Our team will review this route and contact you. This is an enquiry, not a booking.
            </Notice>
          }
          fields={[
            { name: 'pickup', label: 'Pickup location' },
            { name: 'delivery', label: 'Delivery location' },
            {
              name: 'movement',
              label: 'Movement type',
              type: 'select',
              wide: true,
              options: [
                { value: 'import', label: 'Import' },
                { value: 'export', label: 'Export' },
                { value: 'empty', label: 'Empty Container' },
              ],
            },
            { name: 'name', label: 'Contact name', auto: 'name' },
            { name: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel' },
            { name: 'company', label: 'Company', optional: true, wide: true, auto: 'organization' },
          ]}
        />
      </div>
    </Modal>
  )
}
