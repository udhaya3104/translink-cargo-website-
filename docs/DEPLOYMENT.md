# Deployment

The build is a standalone Node server in a Docker image. Nothing has been deployed yet.

## Before going live

- [ ] `NEXT_PUBLIC_SITE_URL` – official https domain (a **build argument**; until it is set, search engines are told not to index)
- [ ] `CRM_API_BASE_URL`, confirmed by the CRM owner, and one supervised test booking
- [ ] `JK_EMPTY_BOOKING_URL` – approved portal address
- [ ] `CONTACT_ENQUIRY_ENDPOINT`, `ROUTE_ENQUIRY_ENDPOINT`
- [ ] App store links, when released
- [ ] Approval of the privacy policy and terms; then remove the draft note in `src/components/pages/LegalPage.tsx` and the `noindex` in both pages
- [ ] Original logo file, or approval of the redrawn one
- [ ] Container sizes and their CRM names

## Docker

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain -t translink-cargo-web .
docker run -p 3000:3000 --env-file .env.production translink-cargo-web
```

`docker compose up --build` does the same.

## Coolify

1. New resource → Dockerfile, port 3000.
2. Add the variables from `.env.example`. Mark `NEXT_PUBLIC_SITE_URL` as a build variable.
3. Health check path: `/api/site-config`.
4. Keep one replica (see "Duplicates" in CRM_INTEGRATION.md).

## Cloudflare

- SSL mode Full (strict).
- Leave `/api/*` and `/go/*` uncached. `/_next/static/*` sends its own long cache header. `/art/*` must revalidate on every visit: file names stay the same when artwork is repainted.
- The rate limiter reads `cf-connecting-ip`. Allow traffic to the server only from Cloudflare, so this header cannot be faked.
- Switch off Rocket Loader; it delays the page scripts.

## Rollback

Settings are read at run time, so a wrong value is fixed by changing the variable and restarting. For code, redeploy the previous image tag.
