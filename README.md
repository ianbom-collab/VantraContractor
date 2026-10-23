# VANTRA STUDIO

Architecture and interior design frontend built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Radix, Embla, and Lucide. Existing dark styling, Raleway typography, layout, responsive rules, and interactions are preserved.

## Run and verify

PowerShell:

```powershell
npm ci
npm run dev
npm test
npm run lint
npm run typecheck
npm run build
npm run start -- --hostname 127.0.0.1 --port 3120
$env:QA_ORIGIN = 'http://127.0.0.1:3120'
Get-Content scripts/browser-qa.py -Raw | browser-harness
```

Browser QA needs the installed Browser Harness CLI and connected Chrome. It captures the rebranded homepage, listing, details, and menu at five viewports, compares geometry with the approved before-rebrand capture, and checks navigation and inquiry behavior. Reports live under `artifacts/rebrand/`. It never sends a message.

## Content and routes

`src/data/content.json` contains nine design studies, local photo galleries, five hero frames, four services, six process stages, and two fictional studio personas. All project entries are self-directed visual studies, not verified commissions; no clients, addresses, dimensions, or completion dates are claimed. Editorial studio photographs are not portraits of the personas. Biography descriptions remain accessible without adding visible card sections.

Every project resolves under `/works/[slug]`. Legacy URLs permanently redirect to the corresponding new route. Historical reference captures in `artifacts/reference/` and `docs/reference.md` document the earlier inspection only; they are not rendered or linked by the website.

Set `NEXT_PUBLIC_SITE_URL` to the deployed origin before a production build to resolve social-preview URLs. Vercel uses its supplied deployment URL automatically; local builds fall back to localhost. No canonical business domain is assumed.

## Contact configuration

`src/lib/brand.ts` holds the user-supplied email `mail@furniture.com` and WhatsApp number `628123456789`, normalized from `08123456789`. Ownership and external availability have not been independently verified. No office address, social profiles, company-profile PDF, or canonical domain has been supplied; none is invented.

Inquiries validate locally and open WhatsApp with an encoded message. Nothing is sent automatically, stored, or submitted to a backend. Pop-up failures produce an actionable error. Email links open the user's mail application. No server-delivery success is simulated.

## Assets and preservation

Original path-based SVG wordmarks, VS monogram, favicon, and service illustrations are under `public/branding/` and `public/images/services/`. PNG social-preview and touch-icon variants are rasterized from the same artwork. The active asset manifest records local Pexels image provenance and original studio artwork. Previously licensed architectural images are retained where appropriate; intentional reuse does not imply the depicted buildings belong to this studio.

The navigation repair removes inherited centred-dialog translation utilities through the existing class merger. This avoids a CSS-optimizer interaction that can leave a fullscreen menu half outside the viewport. The stylesheet, entrance/exit timing, focus handling, scroll locking, and reduced-motion behavior remain unchanged.
