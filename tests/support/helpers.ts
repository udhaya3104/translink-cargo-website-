import { expect, type Page } from '@playwright/test'

export const routes = ['/', '/about', '/services', '/services/import', '/services/export', '/services/empty', '/how-it-works', '/transporters', '/download', '/book', '/book/import', '/book/export', '/book/success', '/contact', '/faq', '/privacy-policy', '/terms']

export const inDays = (n: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() + n * 864e5))

export const booking = (company: string, extra: object = {}) => ({
  requestId: crypto.randomUUID(),
  movement: 'import',
  size: '40hc',
  quantity: 2,
  cargo: 'Palletised machine parts',
  weight: 18.5,
  contactName: 'Test Contact',
  company,
  mobile: '98765 43210',
  email: 'test@example.com',
  role: 'Importer',
  pickup: 'Test Port',
  delivery: 'Test City',
  deliveryAddress: '12 Test Street, Test City',
  date: inDays(3),
  consent: true,
  ...extra,
})

export async function stepOne(page: Page) {
  await page.getByLabel('Approx. cargo weight (tonnes)').fill('18.5')
  await page.getByLabel('Cargo description').fill('Palletised machine parts')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Who, where and when?' })).toBeVisible()
}

export async function stepTwo(page: Page, company: string, kind: 'import' | 'export' = 'import') {
  await page.getByLabel('Contact name').fill('Test Contact')
  await page.getByLabel('Company').fill(company)
  await page.getByLabel('Mobile number').fill('9876543210')
  await page.getByLabel('Email').fill('test@example.com')
  await page.getByLabel('Your role').selectOption('Freight forwarder')
  if (kind === 'import') {
    await page.getByLabel('Pickup port or terminal').fill('Test Port')
    await page.getByLabel('Delivery location').fill('Test City')
    await page.getByLabel('Delivery address').fill('12 Test Street')
  } else {
    await page.getByLabel('Loading or stuffing location').fill('Test City')
    await page.getByLabel('Pickup address').fill('12 Test Street')
    await page.getByLabel('Destination port or terminal').fill('Test Port')
  }
  await page.getByLabel('Preferred date').fill(inDays(3))
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Check your request' })).toBeVisible()
}
