# Test report – 25 December 2026

Production build on Windows 11, Node 24, installed Google Chrome. No external system was contacted: the CRM and the enquiry destinations were replaced by `tests/support/stub.mjs`, which follows the documented CRM contract.

## Automated checks

| Check | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint` | No errors |
| `npm run build` | Passes, all 17 pages static |
| Standalone server | Starts and answers |
| `npm test` | 57 of 57 pass |
| `npm audit --omit=dev` | 0 known vulnerabilities |

Covered by `npm test`:

- **Every page (17):** status 200, no console errors, one H1, no axe violations (WCAG 2.1 A and AA), no sideways scrolling at 1920, 1600, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360 and 320 px
- **Links:** every internal link and anchor resolves; unknown addresses answer 404
- **Booking:** import and export journeys, size carried over, editing earlier steps, validation per step, inputs kept after a failure, retry, double click
- **API:** field errors, CRM 5xx / 429 / missing reference / timeout, parallel and repeated submissions create one booking, body size, wrong format, other origins, trap field, rate limit
- **Nothing configured:** no invented success, disabled forms, "Coming Soon", empty portal notice
- **Moving backgrounds (15 pages, motion on):** the scene stays behind every section, every section appears, nothing wide has a light background, no script errors
- **How It Works:** follows the scroll and its step buttons
- **Keyboard:** skip link, services menu, dialog, Escape, focus return; mobile menu

## Lighthouse (one run each, local machine, GPU on)

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home, desktop | 100 | 96 | 100 | 66 (no domain set) | 0.6 s | 0 | 20 ms |
| Home, mobile | 77 | 100 | 100 | 66 (no domain set) | 2.6 s | 0 | 830 ms |
| Contact, mobile | 66 | 100 | 100 | 66 (no domain set) | 1.6 s | 0 | 11,900 ms |

- SEO is 66 because no domain is set and search engines are deliberately told not to index the site.
- Desktop accessibility shows 96 because one heading was measured while it was fading in. The axe checks in `npm test` find no violations.
- Mobile runs simulate a processor four times slower than this one. The blocking time on Contact is the 3D background itself: every frame counts as work. Measure again on real phones.

## Smoothness of the 3D backgrounds

Measured on this computer (Intel UHD graphics, 1440 × 810, production build), frames per second about one second after scrolling to each section:

| Page | fps |
| --- | --- |
| Home | 40–62 |
| About, FAQ | 56–61 |
| Services, export service | 29–62 |
| Contact | 34–62 |
| Phone view | 43–61; about 20–29 with a processor four times slower |

The first two or three seconds after a scene starts loading are less smooth. If a device stays under 16 fps for about four seconds, the scene is removed and its still image remains. This was checked with a processor slowed down 20 times.

## Visual comparison

Each homepage section was compared by eye with its reference at the reference size. Layout, artwork and colours follow the references; this is not a pixel-perfect claim. Known differences:

- People were removed on request and replaced with devices and trucks.
- Headings use Manrope as specified; the reference lettering is a slightly different typeface.
- The logo is redrawn. The references themselves show several versions of it.
- The container and phones are live 3D models, so light and lettering differ slightly from the painted ones.
- The three hero dots are left out because there is only one hero.
- FAQ had no reference image.
- White and light sections were changed to the night palette on request. About uses the 3D port world instead of the supplied light picture; the coverage and Who Can Use pictures are the supplied ones in dusk colours.

Screenshots: `docs/screenshots`.

## Not tested

- A real CRM, empty container portal, enquiry endpoints and app store links
- The Docker image (Docker is not installed on this computer)
- Safari, Firefox and physical phones
- Screen readers by hand
