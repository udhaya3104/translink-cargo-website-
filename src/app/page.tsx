import { AboutPlatform } from '@/components/home/AboutPlatform'
import { BookingBanner } from '@/components/home/BookingBanner'
import { BookingCards } from '@/components/home/BookingCards'
import { ContainerExplorer } from '@/components/home/ContainerExplorer'
import { FAQSection } from '@/components/home/FAQSection'
import { HeroSection } from '@/components/home/HeroSection'
import { HowItWorks } from '@/components/home/HowItWorks'
import { MobileApplications } from '@/components/home/MobileApplications'
import { ServiceCoverage } from '@/components/home/ServiceCoverage'
import { WhoCanUse } from '@/components/home/WhoCanUse'
import { World } from '@/components/pages/World'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'

// Section order is fixed by the brief; section 12 is the footer in layout.tsx.
// One 3D background runs behind all sections that have no scene of their own.
export default function Home() {
  return (
    <>
      <HeroSection />
      <World kind="home" lazy>
        <BookingCards />
        <AboutPlatform />
        <HowItWorks />
        <WhoCanUse />
        <WhyChooseUs />
        <ContainerExplorer />
        <MobileApplications />
        <ServiceCoverage />
        <FAQSection />
      </World>
      <BookingBanner />
    </>
  )
}
