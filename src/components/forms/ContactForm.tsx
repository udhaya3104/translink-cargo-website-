'use client'
import { useSiteConfig } from '@/components/layout/SiteConfig'
import { track } from '@/lib/analytics'
import { contactSchema } from '@/lib/validation/enquiry'
import { Notice } from './Field'
import { SimpleForm } from './SimpleForm'

export function ContactForm() {
  const { loaded, contact } = useSiteConfig()
  return (
    <SimpleForm
      id="contact"
      endpoint="/api/contact"
      schema={contactSchema as never}
      defaults={{ name: '', company: '', phone: '', email: '', message: '' }}
      available={!loaded || contact}
      onSuccess={() => track('contact_enquiry_success')}
      submit="Send Message"
      done={
        <Notice tone="ok" title="Message received">
          Thank you. Our team will reply using the contact details you gave.
        </Notice>
      }
      fields={[
        { name: 'name', label: 'Name', auto: 'name' },
        { name: 'company', label: 'Company', optional: true, auto: 'organization' },
        { name: 'phone', label: 'Phone', type: 'tel', auto: 'tel' },
        { name: 'email', label: 'Email', type: 'email', auto: 'email' },
        { name: 'message', label: 'Message', type: 'textarea', wide: true },
      ]}
    />
  )
}
