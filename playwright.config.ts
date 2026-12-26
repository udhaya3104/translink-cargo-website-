import { defineConfig } from '@playwright/test'

/**
 * Runs against the production build with stand-ins for the CRM and the enquiry
 * destinations (tests/support/stub.mjs). No real system is contacted.
 *   npm run build && npm test
 */
const port = 3200
const stub = 3299
const env = {
  CRM_API_BASE_URL: `http://127.0.0.1:${stub}`,
  CRM_TIMEOUT_MS: '2500',
  JK_EMPTY_BOOKING_URL: 'https://portal.example.com/empty',
  CONTACT_ENQUIRY_ENDPOINT: `http://127.0.0.1:${stub}/contact`,
  ROUTE_ENQUIRY_ENDPOINT: `http://127.0.0.1:${stub}/route`,
  RATE_LIMIT_PER_MINUTE: '500',
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}`, channel: 'chrome', screenshot: 'only-on-failure', contextOptions: { reducedMotion: 'reduce' } },
  webServer: [
    { command: `node tests/support/stub.mjs ${stub}`, port: stub, reuseExistingServer: false },
    { command: `npx next start -p ${port}`, port, reuseExistingServer: false, env },
    // Same build with nothing configured: checks the honest "not available" states.
    { command: `npx next start -p ${port + 1}`, port: port + 1, reuseExistingServer: false, env: { RATE_LIMIT_PER_MINUTE: '6' } },
  ],
})
