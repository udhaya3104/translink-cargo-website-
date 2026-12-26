import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { routes } from './support/helpers'

const widths = [1920, 1600, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360, 320]

for (const path of routes) {
  test(`${path}: loads cleanly, one h1, accessible, no sideways scroll`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`))
    test.setTimeout(90_000) // twelve widths and a full scroll: the homepage needs more than the default on a busy machine
    const res = await page.goto(path)
    expect(res!.status()).toBe(200)
    await expect(page.locator('h1:visible')).toHaveCount(1)
    await page.waitForLoadState('networkidle')
    for (const el of await page.locator('[data-reveal]:visible').all()) {
      await el.scrollIntoViewIfNeeded()
      await expect(el).toHaveCSS('opacity', '1')
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      // Read once the new width has been laid out, not in the middle of the resize.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: `${width}px`, timeout: 3000 }).toBeLessThanOrEqual(0)
    }
    expect(problems).toEqual([])
  })
}

test('no broken internal links or anchors', async ({ page, request }) => {
  const found = new Set<string>()
  for (const path of routes) {
    await page.goto(path)
    for (const h of await page.$$eval('a[href]', (a) => a.map((x) => x.getAttribute('href')!))) if (h.startsWith('/')) found.add(h)
      else if (h.startsWith('#')) await expect(page.locator(h), `${path} ${h}`).toHaveCount(1)
  }
  expect(found.size).toBeGreaterThan(14)
  for (const h of found) {
    if (h.startsWith('/go/')) continue
    expect((await request.get(h.split('#')[0])).status(), h).toBe(200)
    if (h.includes('#')) {
      await page.goto(h)
      await expect(page.locator(`#${h.split('#')[1]}`)).toHaveCount(1)
    }
  }
})

test('unknown pages answer 404', async ({ page }) => {
  expect((await page.goto('/no-such-page'))!.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
})

test('home sections keep the agreed order', async ({ page }) => {
  await page.goto('/')
  const ids = await page.$$eval('main > section, main > div > section', (s) => s.map((x) => x.id))
  expect(ids).toEqual(['', 'book', 'about', 'how-it-works', 'who-can-use', 'why', 'containers', 'apps', 'coverage', 'faq', 'ready'])
})

test('container types, doors and size hand-over', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('#containers')
  await s.scrollIntoViewIfNeeded()
  for (const [n, t] of [['20 FT', 'compact'], ['45 FT', 'Added length'], ['40 FT', 'More floor length']]) {
    await s.getByRole('button', { name: n, exact: true }).click()
    await expect(s.getByText(new RegExp(t))).toBeVisible()
  }
  await s.getByRole('link', { name: 'Book Container' }).click()
  await page.getByRole('dialog').getByRole('link', { name: /Export/ }).click()
  await expect(page.getByRole('radio', { name: '40 FT', exact: true })).toBeChecked()
})

test('keyboard: skip link, services menu, dialog', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const b = page.getByRole('button', { name: 'Show services' })
  await b.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('banner').getByRole('link', { name: /Import Container/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(b).toHaveAttribute('aria-expanded', 'false')
  const book = page.getByRole('banner').getByRole('link', { name: 'Book Container' })
  await book.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(book).toBeFocused()
})

test('mobile menu opens every main page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  const d = page.getByRole('dialog')
  await expect(d.getByRole('link', { name: 'About Us' })).toBeVisible()
  await d.getByRole('link', { name: 'Contact' }).first().click()
  await expect(page).toHaveURL(/\/contact$/)
})
