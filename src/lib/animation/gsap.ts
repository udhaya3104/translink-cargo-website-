/** GSAP is only fetched by sections that run a scroll story. */
export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  gsap.defaults({ ease: 'power2.out', overwrite: 'auto' })
  return { gsap, ScrollTrigger }
}
