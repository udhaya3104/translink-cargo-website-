import Link from 'next/link'
import { Accordion } from '@/components/ui/Accordion'
import { World } from '@/components/pages/World'
import { Go } from '@/components/ui/icons'
import { faqs } from '@/content/faq'
import { JsonLd, pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/faq', 'Frequently Asked Questions', 'Answers about TRANSLINK CARGO booking requests, references, container sizes, route availability and driver registration.')

export default function Page() {
  return (
    <World kind="calm">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }} />
      <section data-stage aria-labelledby="page-title" className="relative min-h-[calc(100svh-72px)] py-[clamp(44px,6vw,120px)]">
        <div aria-hidden className="shade" />
      <div className="wrap grid gap-10 lg:grid-cols-[5fr_8fr] lg:gap-[clamp(32px,5vw,90px)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 id="page-title" className="on-scene text-[clamp(2.3rem,1.2rem+3.4vw,4.4rem)] leading-[1.03]">
            Frequently asked <span className="text-turquoise">questions</span>
          </h1>
          <p className="lede on-scene mt-4 text-white/90">Need something else? Send us a message.</p>
          <Link href="/contact" className="btn btn-bright mt-6">
            Contact Us <Go />
          </Link>
          <img src="/art/q-3d.webp" alt="" width={994} height={1247} className="mt-8 h-auto w-[min(260px,60%)] max-lg:hidden" />
        </div>
        <Accordion items={faqs} />
      </div>
      </section>
    </World>
  )
}
