'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRef } from 'react'
import { SceneFallback } from '@/components/three/SceneFallback'
import { Accordion } from '@/components/ui/Accordion'
import { Go } from '@/components/ui/icons'
import { Reveal } from '@/components/ui/Reveal'
import { faqs } from '@/content/faq'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useMotionPrefs'
import { getCapability } from '@/lib/utilities/capability'

const Scene = dynamic(() => import('@/components/three/QuestionScene'), { ssr: false })

export function FAQSection() {
  const box = useRef<HTMLDivElement>(null)
  const { near, visible } = useInView(box, '60% 0px')
  const can3d = near && getCapability().webgl
  const reduced = useReducedMotion()
  return (
    <section id="faq" data-stage aria-labelledby="faq-title" className="relative py-[clamp(64px,7vw,130px)]">
      <div aria-hidden className="shade" />
      <div className="wrap relative grid gap-10 lg:grid-cols-[40fr_60fr] lg:gap-[clamp(32px,4vw,72px)]">
        <Reveal className="grid lg:grid-rows-[auto_1fr]">
          <div>
            <h2 id="faq-title" className="on-scene text-[clamp(2.3rem,1.2rem+3.7vw,4.7rem)] leading-[1.02]">
              Frequently <br className="max-sm:hidden" />
              asked <br className="max-lg:hidden" />
              <span className="text-turquoise">questions</span>
            </h2>
            <p className="on-scene mt-4 text-[1.06rem] text-white">
              Need something else?{' '}
              <Link href="/contact" className="link-line !min-h-8 font-display font-bold text-teal-ink">
                Contact Us <Go />
              </Link>
            </p>
          </div>
          <div ref={box} className="relative mt-4 h-[clamp(300px,88vw,440px)] lg:h-auto lg:min-h-[440px]" role="img" aria-label="A 3D teal question mark standing on a TRANSLINK CARGO container, with a speech bubble">
            {can3d && !reduced ? <Scene active={visible} /> : <div className="absolute inset-0"><SceneFallback kind="question" /></div>}
          </div>
        </Reveal>
        <Reveal delay={0.12} amount={0.1} className="self-center">
          <Accordion items={faqs} />
        </Reveal>
      </div>
    </section>
  )
}
