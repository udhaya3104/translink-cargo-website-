import { expect, test } from '@playwright/test'

/** The other specs run with reduced motion; these cover the moving version of the pages. */
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

test('how it works follows the scroll and its step buttons', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/how-it-works')
  await expect(page.locator('h1:visible')).toHaveCount(1)
  const current = page.locator('#how-it-works [aria-current="step"]')
  await expect(current).toHaveAccessibleName('Go to step 1: Submit a request')
  await page.evaluate(() => {
    const run = document.querySelector<HTMLElement>('#how-it-works > div')!
    window.scrollTo({ top: (run.offsetHeight - innerHeight) * 0.6, behavior: 'instant' })
  })
  await expect(current).toHaveAccessibleName('Go to step 3: Transporter offer')
  await page.getByRole('button', { name: 'Go to step 4: Pickup & delivery' }).click()
  await expect(current).toHaveAccessibleName('Go to step 4: Pickup & delivery')
  await page.getByRole('button', { name: 'Go to step 2: Platform review' }).click()
  await expect(current).toHaveAccessibleName('Go to step 2: Platform review')
  expect(errors).toEqual([])
})

const pages = ['/', '/about', '/services', '/services/import', '/services/export', '/services/empty', '/how-it-works', '/contact', '/faq', '/transporters', '/download', '/book', '/book/import', '/book/success', '/privacy-policy']
for (const path of pages)
  test(`${path}: background stays behind every section`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(path)
    const back = page.locator('[data-world]')
    await page.locator('[data-stage]').first().scrollIntoViewIfNeeded()
    const still = back.locator('img')
    await expect.poll(() => still.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(300)
    for (const stage of await page.locator('[data-stage]').all()) {
      await stage.scrollIntoViewIfNeeded()
      await expect(back).toBeInViewport({ ratio: 0.85 }) // everything below the header
      for (const r of await stage.locator('[data-reveal]').all()) {
        await r.scrollIntoViewIfNeeded()
        await expect(r).toHaveCSS('opacity', '1', { timeout: 15_000 }) // three 3D pages share one GPU here
      }
    }
    // One night palette: nothing wide may have a light background
    const light = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('body *')]
        .filter((e) => {
          const r = e.getBoundingClientRect()
          if (r.width < innerWidth * 0.6 || r.height < 60 || e.closest('.day')) return false
          const [red, green, blue, alpha = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? []).map(Number)
          return alpha > 0.5 && red + green + blue > 480
        })
        .map((e) => e.className),
    )
    expect(light).toEqual([])
    expect(errors).toEqual([])
  })
