import Link from 'next/link'
import { ContactForm } from '@/components/forms/ContactForm'
import { RouteEnquiryButton } from '@/components/pages/RouteEnquiryButton'
import { World } from '@/components/pages/World'
import { WorldHero, WorldPanel } from '@/components/pages/worldBlocks'
import { Go } from '@/components/ui/icons'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/contact', 'Contact Us', 'Send TRANSLINK CARGO a message about container transport, or check availability for your route.')

export default function Page() {
  return (
    <World kind="contact">
      <WorldHero
        eyebrow="Contact"
        title={
          <>
            Talk to us about <span className="text-turquoise">your cargo</span>
          </>
        }
        text="Send a message and our team will reply using the contact details you give."
      >
        <a href="#message" className="btn btn-bright">
          Send a message <Go />
        </a>
        <RouteEnquiryButton />
      </WorldHero>
      <WorldPanel id="message" title="Send a message" side="right" wide flat>
        <ContactForm />
        <p className="mt-7 border-t border-line pt-5 text-body">
          Ready to book? A booking request is faster than a message and gives you a reference.{' '}
          <Link href="/book" className="link-line font-display font-bold text-teal-ink">
            Start a booking request <Go />
          </Link>
        </p>
      </WorldPanel>
    </World>
  )
}
