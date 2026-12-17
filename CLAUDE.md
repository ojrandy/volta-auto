# CLAUDE.md — golfcarts.com rebuild (voltacrest)

Rebuild of golfcarts.com (Whisper Outdoor × Cart Nation) as one Next.js app: public site + `/admin` dashboard. Source of the old site is lost; the live site is the reference.
Deadline: **Thu 2026-12-17**. V1 = pixel-faithful site + dashboard. V2 = payments/logistics.

## Read first
`docs/01`–`docs/09`. Start with 01 (scope), 02 (URLs), 05 (design), 08 (tracker).
`AGENTS.md` warns this Next.js version differs from older releases: check `node_modules/next/dist/docs/` before using an API.

## Stack
Next.js 16 App Router · React 19 · TypeScript strict · Tailwind v4 · Prisma + Postgres · Auth.js (credentials) · Zod · Resend · Leaflet/OSM · Vercel.

## Commands
```
npm run dev        # local server
npm run build      # must pass before any "done"
npm run lint
npx prisma migrate dev
npm run seed         # idempotent; needs local DB (npx prisma dev -d -n voltacrest) and .env
```

## Non-negotiables
1. **Same URLs** as the live site, trailing slash included (`docs/02-site-map.md`). Changed URL → 301 in `src/lib/redirects.ts`.
2. **Public site is pixel-identical to the live site**: same design, photos, copy, icons, phone numbers. Follow the **parity protocol in `docs/05-design-system.md`** for every UI task: measure the live page in the browser (Claude in Chrome) before building, compare side by side at 390 / 768 / 1440 after building, log a ✔ line in `docs/08`. Use tokens from `globals.css`; no raw hex in components. Never guess a value that can be measured.
2a. **Live site is read-only.** Browse, screenshot, read computed styles and fetch pages. Never submit a form, add to cart, apply a coupon or sign in on golfcarts.com.
2b. **Emails:** reproduce the live notification/confirmation emails once the client supplies samples (`docs/08` question 2). Until then use `MAIL_TO` and a plain template; do not invent branded copy.
3. **Simple over clever.** No abstraction until it is used three times. No state library, no extra API layer, no feature that is not in `docs/07` or `docs/02`.
4. **Server Components by default.** `"use client"` only for gallery, tabs, accordion, map, mobile nav, forms.
5. **Server Actions + Zod** for every mutation. Schemas live in `src/lib/validators.ts`.
6. **Auth check inside every admin page and every admin action**, never middleware alone.
7. **DB write first, email second.** A failed email never loses a lead.
8. **Never commit secrets.** `.env*` is ignored. Only `NEXT_PUBLIC_*` may reach the browser.
9. **Sanitize** any HTML from the crawl or the editor before rendering.
10. **No payment gateway, no card data, no tax, no customer accounts.** Orders are paid manually with an uploaded receipt; follow `docs/10-orders-checkout-spec.md`.

## Conventions
- Files: `kebab-case.tsx`; components `PascalCase`; one component per file.
- Imports use `@/` alias. Server-only code in `src/lib` and `src/server`.
- Prices are whole dollars (ints).
- Images through `next/image`; every image has alt text.
- Small commits, message format `area: change` (e.g. `home: add hero`).

## Definition of done (per task)
Builds, lints, works at 390 / 768 / 1440 px, keyboard-usable, matches the live page, tracker in `docs/08` updated.

## Working rules for Claude
- Ask only when blocked on a client-owned decision; otherwise pick the simple default and log it in `docs/08` decisions.
- Do not add dependencies without saying why.
- Do not touch the live site, submit its forms, or place orders on it. Read-only browsing only.
- After modifying code, run `npm run build`.
