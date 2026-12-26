import { expect, test, type APIRequestContext } from '@playwright/test'
import { booking, inDays } from './support/helpers'

const post = (r: APIRequestContext, url: string, data: unknown) => r.post(url, { data })
const bare = 'http://localhost:3201'
const stub = 'http://127.0.0.1:3299/seen'
type Seen = { url: string; body: Record<string, unknown> }[]

test('accepts a booking and returns the CRM reference', async ({ request }) => {
  const r = await post(request, '/api/bookings', booking('Good Cargo A'))
  expect(r.status()).toBe(201)
  const b = await r.json()
  expect(b).toMatchObject({ ok: true, test: false })
  expect(b.reference).toMatch(/^STUB-\d+$/)
  const sent = ((await (await request.get(stub)).json()) as Seen).find((s) => s.body.companyName === 'Good Cargo A')!.body
  expect(sent).toMatchObject({ customerPhone: '+919876543210', customerEmail: 'test@example.com', pickupLocation: 'Test Port', dropLocation: 'Test City', importer: 'Good Cargo A', lots: [{ size: '40ft HC', qty: 2 }] })
  expect(sent.cargoDetails).toContain('Movement: IMPORT')
  expect(sent.cargoDetails).toContain('Delivery address: 12 Test Street')
})

test('rejects invalid details field by field', async ({ request }) => {
  const r = await post(request, '/api/bookings', booking('X', { mobile: '123', date: inDays(-2), size: '99ft', deliveryAddress: '', consent: false, email: '' }))
  expect(r.status()).toBe(422)
  const b = await r.json()
  expect(b.code).toBe('VALIDATION')
  expect(Object.keys(b.fields)).toEqual(expect.arrayContaining(['mobile', 'date', 'size', 'consent', 'company']))
  const e = await (await post(request, '/api/bookings', booking('Needs Mail', { email: '' }))).json()
  expect(e.fields.email).toBeTruthy()
})

test('never invents success when the CRM fails', async ({ request }) => {
  for (const [who, status, code] of [
    ['Down', 502, 'UPSTREAM'],
    ['Busy', 429, 'RATE_LIMITED'],
    ['NoRef', 502, 'UPSTREAM'],
  ] as const) {
    const r = await post(request, '/api/bookings', booking(`${who} Cargo`))
    expect(r.status()).toBe(status)
    expect(await r.json()).toMatchObject({ ok: false, code })
  }
})

test('parallel, repeated and identical submissions create one booking', async ({ request }) => {
  const b = booking('Twice Cargo')
  const all = await Promise.all([post(request, '/api/bookings', b), post(request, '/api/bookings', b), post(request, '/api/bookings', { ...b, requestId: crypto.randomUUID() })])
  const refs = new Set(await Promise.all(all.map(async (r) => (await r.json()).reference)))
  expect(refs.size).toBe(1)
  const seen = (await (await request.get(stub)).json()) as Seen
  expect(seen.filter((s) => s.body.companyName === 'Twice Cargo')).toHaveLength(1)
})

test('a retry after a timeout returns the first booking', async ({ request }) => {
  const b = booking('Slow Cargo')
  const first = await post(request, '/api/bookings', b)
  expect(first.status()).toBe(504)
  expect((await first.json()).code).toBe('TIMEOUT')
  await new Promise((r) => setTimeout(r, 1500))
  const second = await post(request, '/api/bookings', b)
  expect(second.status()).toBe(201)
  const seen = (await (await request.get(stub)).json()) as Seen
  expect(seen.filter((s) => s.body.companyName === 'Slow Cargo')).toHaveLength(1)
})

test('guards: body size, format, other origins, trap field', async ({ request }) => {
  expect((await post(request, '/api/bookings', booking('Big', { instructions: 'x'.repeat(20_000) }))).status()).toBe(413)
  expect((await request.post('/api/bookings', { data: '{oops', headers: { 'Content-Type': 'application/json' } })).status()).toBe(400)
  expect((await request.post('/api/bookings', { data: 'a=1', headers: { 'Content-Type': 'text/plain' } })).status()).toBe(400)
  expect((await request.post('/api/bookings', { data: booking('Other'), headers: { Origin: 'https://evil.example' } })).status()).toBe(400)
  expect((await post(request, '/api/bookings', booking('Bot', { website: 'spam' }))).status()).toBe(400)
})

test('contact and route enquiries: success, failure, validation', async ({ request }) => {
  const id = () => ({ requestId: crypto.randomUUID() })
  expect((await post(request, '/api/contact', { ...id(), name: 'Test', email: 'a@example.com', message: 'Hello from a test' })).status()).toBe(200)
  expect((await post(request, '/api/contact', { ...id(), name: 'Test', email: 'a@example.com', message: 'fail please now' })).status()).toBe(502)
  const v = await post(request, '/api/contact', { ...id(), name: 'Test', message: 'No way to answer me' })
  expect((await v.json()).fields.phone).toBeTruthy()
  expect((await post(request, '/api/route-enquiry', { ...id(), pickup: 'Test A', delivery: 'Test B', movement: 'export', name: 'Test', mobile: '9876543210' })).status()).toBe(200)
  expect((await post(request, '/api/route-enquiry', { ...id(), pickup: 'Test A' })).status()).toBe(422)
})

test('container types and empty redirect', async ({ request }) => {
  const c = await (await request.get('/api/container-types')).json()
  expect(c.source).toBe('crm')
  expect(c.containerTypes).toHaveLength(4)
  const r = await request.get('/go/empty?url=https://evil.example', { maxRedirects: 0 })
  expect(r.status()).toBe(307)
  expect(r.headers().location).toBe('https://portal.example.com/empty')
})

test.describe('nothing configured', () => {
  test('stays honest', async ({ request, page }) => {
    const r = await post(request, `${bare}/api/bookings`, booking('Unset'))
    expect(r.status()).toBe(503)
    expect((await r.json()).code).toBe('NOT_CONFIGURED')
    const go = await request.get(`${bare}/go/empty`, { maxRedirects: 0 })
    expect(go.headers().location).toBe('/services/empty?portal=unavailable')
    await page.goto(`${bare}/services/empty`)
    await expect(page.getByText('The external booking portal link is not available yet.')).toBeVisible()
    await page.goto(`${bare}/contact`)
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeDisabled()
    await page.goto(`${bare}/download`)
    await expect(page.getByText('Coming Soon', { exact: true })).toHaveCount(2)
  })
  test('rate limit', async ({ request }) => {
    const codes: number[] = []
    for (let i = 0; i < 9; i++) codes.push((await post(request, `${bare}/api/route-enquiry`, {})).status())
    expect(codes.filter((c) => c === 429).length).toBe(3)
  })
})
