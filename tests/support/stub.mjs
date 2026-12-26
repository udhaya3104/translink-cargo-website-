// Stand-in for the CRM intake and enquiry destinations. Follows the documented
// contract: 201 {ok, bookingNo}, 400 {error}, 429 {code}, 500.
// The company name selects a behaviour.
import { createServer } from 'node:http'

const seen = []
const flaky = new Set()
createServer(async (req, res) => {
  const send = (code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
  }
  if (req.url === '/api/public/masters/container-types') return send(200, [{ name: '20ft' }, { name: '40ft' }, { name: "40' HC" }, { name: '45ft' }])
  if (req.url === '/seen') return send(200, seen)
  let raw = ''
  for await (const c of req) raw += c
  if (req.method !== 'POST') return send(200, {})
  const b = JSON.parse(raw)
  seen.push({ url: req.url, body: b })
  if (req.url === '/api/public/enquiry') {
    const missing = ['customerName', 'customerPhone', 'customerEmail', 'pickupLocation', 'dropLocation'].filter((k) => !b[k])
    if (missing.length) return send(400, { error: `Missing required fields: ${missing.join(', ')}` })
    const who = b.companyName
    if (who.startsWith('Down')) return send(500, { error: 'Could not save enquiry' })
    if (who.startsWith('Busy')) return send(429, { ok: false, code: 'RATE_LIMITED' })
    if (who.startsWith('NoRef')) return send(200, { ok: true })
    if (who.startsWith('Slow')) await new Promise((r) => setTimeout(r, 4500))
    if (who.startsWith('Flaky') && !flaky.has(who)) {
      flaky.add(who)
      return send(500, {})
    }
    return send(201, { ok: true, bookingNo: `STUB-${String(seen.length).padStart(4, '0')}`, message: 'Enquiry received' })
  }
  if (b.message?.includes('fail please')) return send(500, {})
  return send(200, { ok: true })
}).listen(Number(process.argv[2]), '127.0.0.1')
