# TRANSLINK CARGO website

Marketing and container booking request site. Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, GSAP, Motion, Three.js / React Three Fiber.

## Commands

```bash
npm ci               # install
npm run dev          # http://localhost:3100
npm run typecheck
npm run lint
npm run build        # production build (standalone output)
npm start            # serve the build on port 3100
npm test             # browser and API tests; needs a build and Google Chrome
```

## Settings

Copy `.env.example` to `.env.local`. Every value is optional: whatever is missing is shown honestly as "not available" on the site. For local form testing set `CRM_MOCK=1` with `npm run dev`; it returns a labelled TEST reference and is ignored in production builds.

## Where things are

| Path | Content |
| --- | --- |
| `src/app` | Routes, API handlers, metadata |
| `src/components/home` | The homepage sections, in order in `src/app/page.tsx` |
| `src/components/plate`, `src/lib/plate` | WebGL2 engine for the moving artwork |
| `src/components/three`, `src/lib/three` | 3D models and scenes: container, truck, journey, port background, phones, question mark |
| `src/components/forms`, `src/lib/validation` | Forms and the rules shared with the API |
| `src/lib/crm`, `src/config/integrations.ts` | Everything that talks to other systems (server only) |
| `src/content`, `src/config` | Text, navigation, container types |

More: [design system](docs/DESIGN_SYSTEM.md), [assets](docs/ASSET_INVENTORY.md), [CRM integration](docs/CRM_INTEGRATION.md), [deployment](docs/DEPLOYMENT.md), [test report](docs/TEST_REPORT.md).
