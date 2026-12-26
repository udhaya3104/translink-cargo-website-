import { LegalPage } from '@/components/pages/LegalPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/privacy-policy', 'Privacy Policy', 'How the TRANSLINK CARGO website handles the details you submit.', { robots: { index: false, follow: true } })

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        { h: 'What you give us', p: ['Booking requests ask for your name, company, mobile number, email, role, pickup and delivery details, preferred schedule and cargo information. Route enquiries and contact messages ask for less. Fields marked Optional can be left empty.'] },
        { h: 'How it is used', p: ['Your details are used to review your request, check route availability and contact you about it.', 'When you submit a booking request, it is passed to our booking system so the operations team can process it. That system may create a customer record linked to your email address or mobile number.'] },
        { h: 'Who receives it', p: ['Transport providers may receive the details they need to carry out a movement once it goes ahead.', 'Empty container bookings take place on a separate external portal with its own privacy policy. Nothing you enter on this website is sent to that portal.'] },
        { h: 'What stays in your browser', p: ['After a successful booking request, the reference number is kept in your browser tab so the confirmation page can show it. It is removed when you close the tab.', 'Analytics are switched off. If they are introduced later, they will need your consent and will never include the contents of a form.'] },
        { h: 'Still to be confirmed', p: ['The name and address of the responsible company, how long details are kept, and the contact point for privacy requests will be added here when this policy is approved.'] },
      ]}
    />
  )
}
