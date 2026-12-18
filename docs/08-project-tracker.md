# 08 · Project Tracker

Legend: ☐ todo · ◐ in progress · ☑ done · Update this file at the end of every work session.

## Milestones
| Date | Goal |
|---|---|
| Tue 12-15 | Audit, docs, scaffold, content crawl, design tokens, header/footer/home |
| Wed 12-16 | All public page types, forms, dashboard |
| Thu 12-17 AM | Seed full content, QA, SEO + redirects |
| Thu 12-17 PM | Deploy, DNS plan, handover |

## Day 1 · Tuesday
- ☑ Live-site audit (sitemaps, nav, plugins, design tokens)
- ☑ Next.js scaffold, dependencies
- ☑ Docs 01–09, CLAUDE.md, prompt.md
- ☐ Prisma schema + first migration (needs DATABASE_URL)
- ☑ `scripts/crawl.mjs` → `data/*.json`, images to `public/media/`, screenshots to `docs/reference/` (see `data/crawl-report.md`)
- ☐ Design tokens in globals.css, Open Sans
- ☑ Announcement bar, header, footer, mobile nav — parity ✔ 390/768/1440 (header, bar, dropdown, drawer, footer; measured vs live 2026-12-15)
- ◐ Home page: all sections built and matched at 1440; 768/390 matched down to the video block; Lighthouse mobile target not reliably met (see parity log)

## Day 2 · Wednesday
- ☑ Product listing/series pages, product detail page (V1·4; parity ◐, see log)
- ☑ Accessories pages, compare page (V1·4; parity ◐)
- ☑ Locations index (Leaflet/OSM map + search + use my location), state and city pages with LocalBusiness JSON-LD (V1·5; parity ◐)
- ☑ Blog index (paginated /blog/, /blog/page/N/) + flat post pages /<slug>/ (V1·5; parity ◐)
- ☑ Content pages from the Page table via /<slug>/ (V1·5); form pages (contact-us, request-appointment, product-registration, help, coupon-form) show text only until the Forms task
- ☑ Forms (V1·6): contact, help, quote, finance, appointment, registration → Zod, honeypot, in-memory rate limit, Submission row, Resend to MAIL_TO + sender confirmation, emailSent flag (`src/server/actions/forms.ts`). Parity ◐: field labels are a Gravity-Forms-style guess because the live forms are iframes; compare with live and adjust `src/lib/form-defs.ts`. coupon-form still text only.
- ☑ /cart/ and /checkout/ show a friendly message with the quote form inline (no new URL)
- ☑ Auth + admin layout (V1·7): Auth.js credentials, bcrypt, JWT 8 h, login rate limit (8 / 15 min / IP), generic error. `requireAdmin()` (`src/server/admin.ts`) is the first line of every admin page, route handler and Server Action; `src/proxy.ts` only redirects cookie-less visitors.
- ☑ Admin (V1·7): Overview, Leads (filters, drawer, status, note, CSV), Products (+ options editor, multi-image upload), Posts, Pages, Locations, Settings. Acceptance 1–5 of docs/07 run by hand 2026-12-15 on a dev server: 1 login ✔; 2 contact form → lead listed at once ✔ (email NOT verified, no Resend key locally; lead shows "Email failed"); 3 W5 price edit → public page shows it ✔; 4 unpublish post → 404, republish → 200 ✔; 5 logged-out `/admin/**` and actions rejected (also with a forged cookie) ✔.
- ☐ Admin not built (not in the V1·7 brief): `/admin/home` (hero, banners, rebate, About, video, FAQ). Home content is still editable only in the `home` Setting.

## Day 3 · Thursday
- ◐ Seed production data from crawl — seed script complete and idempotent (99 products, 59 posts, 110 locations, 40 pages, admin user, settings; local DB verified). NOT run against production: no Neon database yet.
- ☐ Visual QA vs live site at 390/768/1440
- ☑ Metadata, sitemap.xml, robots.txt, JSON-LD (Product, LocalBusiness, Article) — V1·8; BreadcrumbList not built
- ☑ 301 redirect map — `src/lib/redirects.ts`: /shop/, /shop-golf-carts/, /my-account/ (verified 308 on a production build; Next sends 308 for permanent redirects). Every other path in 02 keeps its URL.
- ◐ Lighthouse pass on home + product — see V1·8 log below; mobile performance target NOT met
- ☑ Security checklist (09) — 12 of 13 ticked; session cookie `Secure` flag left for the preview URL (reason in docs/09)
- ☐ Deploy to Vercel, env vars, SPF/DKIM — BLOCKED, see V1·8 log below
- ☐ Handover notes, admin credentials via secure channel

## Parity log (a page is done only when it has a ✔ line)
Format: `/path/ — parity ✔ 390/768/1440 — date`. 
- Global chrome (announcement bar, sticky header + Shop/Accessories dropdowns, mobile drawer, footer incl. blue financing band) — parity ✔ 390/768/1440 — 2026-12-15

- / (home) — parity ◐ — 2026-12-15 (NOT ✔). Matched: 1440 all anchors within ±2px of live (page height 11744 vs 11724); 768 and 390 match through hero, lineup, tabs/list and rebate structure; footer is 3-column at 768. Remaining differences: (1) 768/390 vertical offsets after the rebate card could not be measured reliably (live iframe numbers at 390 had a constant ~102px offset), 390 total height 17618 vs live 17287; (2) banner overlay is bg-black/45, not measured against live; (3) footer bottom ~20px taller than live at 1440; (4) footer at 390, hover and open states not compared; (5) pill text wrapping at 390 not compared. Lighthouse: desktop 0.98–1.0; mobile 0.85 / 0.81 / 0.90 after content-visibility on lower sections (earlier runs 0.79–0.98). TBT 380–560 ms, from react-dom hydration plus ~97KB RSC payload (all six tabs' cards are serialized). Target ≥ 90 is NOT reliably met. Next idea: send only the active tab's cards in the RSC payload.

- /product/w5/ — parity ◐ — 2026-12-16: configurator logic verified (live W5: Electric reveals Suspension + Lithium Battery Upgrade; Gas reveals Gas Powertrain Exterior Upgrades; Lifted/Non-Lifted reveal their exterior group; totals = base + visible selections, tested $11,699 + $699 + $299 = $12,697 and server recompute). Layout compared with `docs/reference/product-cart-*.png` at 1440 by eye; no horizontal overflow at 390/768/1440 on all 19 catalog pages checked. NOT done: pixel measurements of the promo/coupon block, 390/768 side by side, colour-swatch → gallery image swap (live behaviour not verified), Testimonial block (text not in the crawl), card-logo images in the Secure Checkout bar (text badges), Salesperson names (question 7).
- Catalog pages (/shop-all/, /specialty-carts/, 2-4 / 6 seater, vision, beast-series, performance, cloud, compare-beast, compare-golf, compare-carts, 3 inventory pages, accessory hub + 8 categories) — parity ◐: content and structure from the crawl, overflow-checked at three widths, not yet side by side with live. Missing on purpose: inventory filters (price slider, year, condition…), "Quick View", Add-to-cart on accessory tiles.

## Decisions
- V1·5 routing: `(site)/[slug]` serves Page then Post rows; every explicit folder wins over it, unknown slugs call `notFound()` (HTTP 200 + noindex under Cache Components, same as products). `(site)/locations/[...path]` is one catch-all for state, city and the live oddities `/locations/north-charleston/` and `/locations/new-york/albany-ny/latham-ny/`. Blog pagination is `/blog/page/N/` (server links, no client JS).
- Content loaders `src/lib/content.ts`: DB first, crawl JSON fallback (same as catalog/home). All crawled HTML goes through `src/lib/sanitize.ts` (sanitize-html allow-list) before render. Added deps: `leaflet` (+types; map, per docs/03), `sanitize-html` and `cheerio` moved to runtime deps.
- `terms-of-use`, `privacy-policy`, `termsandprivacy`, `sitemap` were missing from the crawl; read once from the live site in the browser (read-only) and merged into `data/pages.json` (source: "browser"). Seed still does not load Page/Post/Location (V1·8).
- Known gaps: city-page Testimonial (not in the crawl), blog search + topic filter, state-page map is ours (live shows a grey block), `/locations/minnesota/minneapolis/` is linked from the index but has no page in the sitemap, `/blog/` seo title is not verified against live.
- V1·4 catalog: `src/lib/catalog.ts` reads Product rows (DB) and falls back to `data/products.json`; both go through one `build()` so the seed only has to keep the raw crawl fields. `prisma/seed.ts` now also stores `specs = {body, related, seo, categories}` (needed for the description tabs, related products, SEO). Re-run `npm run seed` after pulling.
- Listing pages parse the stored Page body (`src/lib/listings.ts`, cheerio, now a runtime dependency because it parses crawl HTML during prerender). /shop-all/ and /specialty-carts/ have no crawled page: built from home tabs. /tires/ has none either: built from the tire products. Their <title> is "<name> | Golfcarts.com" (live titles unreadable: Cloudflare blocks fetch).
- `trailingSlash: true` added in next.config.ts (doc 02 rule 1).
- Unknown/unpublished /product/<slug>/ → `notFound()`; under Cache Components the HTTP status stays 200 with `noindex` for slugs not in generateStaticParams (framework behaviour). A real 404 would need a Proxy check.
- ZIP → nearest store is approximated by closest ZIP number among the 110 stores (no geocoder); "Use my location" uses real distance. Replace when a ZIP geocoder is chosen.
- Configurator: ADD TO CART and GET MY LOCAL COUPON both open a name/email/phone dialog, then `submitConfiguration` (Zod, total recomputed on the server, DB write then Resend email) → QUOTE Submission.
- Known live gaps copied as-is: `ff4-product-img.jpg` and `w7-product-img.jpg` on /2-4-seater-golf-carts/ are 404 on the live site too; links to /product/the-beast-4x4/ and /product/beast-48/ point at products that do not exist in the sitemap (404 for now, question 6).
- Home content comes from `Setting` key `home`, falling back to `data/home.json`; card name and bullet lines come from `Product` when the row exists. Nothing is seeded yet.
- FAQ answers render as plain text (`answerText`), so no HTML is injected. The crawled answers contain no links.
- Banner photos and the rebate photo (`public/media/home/banners/*.jpg`, `rebate/cta-img.jpg`) were missing from the crawl and were fetched from the live site (read-only).
- "Shop Now" goes to `/shop-golf-carts/` (the crawl has it without a trailing slash).
- Duplicate "The Beast" card kept as on the live site (question 6).

- /locations/, /locations/<state>/, /locations/<state>/<city>/, /blog/, post and content pages — parity ◐ — 2026-12-15: structure compared with `docs/reference/` at 1440 by eye (locations index, city page); 390/768 not compared side by side. 5 random URLs per type (state, city, post, content page) resolve with the same path and the crawled <title>.

## Open questions for client
1. Who holds the domain and DNS?
2. **Emails "same as live site":** the old WordPress sends form notifications and customer confirmations, but their addresses and templates are not visible from outside. We must not submit live forms to find out. Need from the client: the notification recipients, sender address and a sample of each email (contact, finance, appointment, coupon, order), or a login to the old mail logs. Until then V1 uses `MAIL_TO` from `.env`.
3. Do they have an Authorize.net account active for V2?
4. Do they have the product photography originals (the crawl gets web-size only)?
5. Is reuse of the Whisper / Cart Nation branding and "Managed by Digital Engage" credit approved as-is?
6. The live home grid lists "The Beast" twice — keep or drop?
7. Which dealer/salesperson names populate the "Salesperson" dropdown on product pages?
8. Where do the "Save up to $1300" and "Inventory Reduction Sale" pop-ups trigger?

## Risks
| Risk | Mitigation |
|---|---|
| 145 locations and 100 products take long to crawl | Script first, hand-fix only the top products |
| Pixel match eats time | Match home + product page exactly; others reuse components |
| Email lands in spam | Verify domain early on Wednesday |
| Scope creep into checkout | V1 stubs only |

## V1·7 admin redesign (2026-12-16)
- Client asked for a full SaaS dashboard UI (reference screenshot), which supersedes "no charts" in docs/07. Charts are dependency-free server-rendered SVG (`src/components/admin/charts.tsx`); theme tokens are scoped to `.admin` in `globals.css`, so the public site is unaffected.
- Checked at 390 px (no horizontal overflow) and ~1570 px; 768 px not checked. Known: `next dev` shows a `crypto.getRandomValues()` prerender warning on admin routes (present before the redesign; production build passes).

## V1·7 decisions (2026-12-15)
- Public prices: the numeric Product columns (msrp, factoryPrice, cashPrice, monthly, couponValue, couponPrice) now override the number parsed from `priceBlock` when set (`src/lib/catalog.ts`). Verified equal for all 16 carts before the change. The "SAVE $…" labels still come from `priceBlock`.
- Seed no longer overwrites existing rows (dashboard edits survive); `SEED_RESET=1` restores the old behaviour. Seed now also loads pages (40), posts (59), city locations (110) and the admin user from `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`.
- Post/page bodies are edited as HTML (sanitized on save with the same allow-list as render), not markdown: the crawled bodies are HTML.
- Slugs (product, post, location) are fixed after creation to keep URLs stable. Hard delete (product, post, location) asks in a dialog; pages cannot be deleted.
- Settings: announcement has an on/off flag (`enabled`); phones, hours, legal text and social links are stored in Setting `site` but the public footer does not read them yet. `site.notifyEmail` is used for lead emails before `MAIL_TO`.
- Off Vercel, Auth.js needs `AUTH_TRUST_HOST=true`. In `.env` the bcrypt hash must be single-quoted (it contains `$`).

## Decisions log
- 2026-12-15: Single Next.js app, Postgres + Prisma, Auth.js, Resend, Vercel.
- 2026-12-15: V1 has no payments; cart and checkout route to a quote form.
- 2026-12-15: Leaflet/OSM for the map to avoid API keys.
- 2026-12-16: header and footer use the client's image logo (`public/images/brand/logo.png`, stray edge pixels removed) with a fade-in and hover lift; replaces the text wordmark. Checked at 320/390/768/1280+.

## Decisions log
- 2026-12-15 crawler: posts/pages from WP REST (`/wp-json/wp/v2`), products/locations/home parsed from HTML (cheerio). Dev deps added: `cheerio`, `sanitize-html` (HTML allow-list), `playwright-core` (rendered price blocks + screenshots via installed Chrome).
- Cart products = 16 (includes `the-beast-le`, `pro-stretch-6-seats`; `the-beast-4x4` from doc 02 is not in the product sitemap). `the-beast-le` and `pro-stretch-6-seats` have no configurator/gallery on the live page.
- Locations: 145 sitemap entries = 110 city stores + 34 state pages + 1 index. Real stores are 110, not 140+.
- Posts: 59 (the 60th sitemap entry is `/blog/`, the index).
- Post dates in `posts.json` are WordPress local time (US Eastern) with no zone; the seed must treat them so.
- Static home HTML shows announcement "Inventory Reduction Sale · Get Coupon"; doc 02 says "December Clearance Event". Check at parity time (may switch by date).
- Home grid lines for Utility Cart / FF6 are "." on the live site; copied as-is.
- Cart `priceBlock` = rendered text from headless Chrome (JS-populated coupon/ZIP block included); `priceBlockStatic` = raw HTML text.
- 2026-12-15 media: `public/media/` (~700 MB) is gitignored and local-only for now. Before deploy, move it to object storage (R2/Blob/S3) and prefix `/media/...` paths with a `MEDIA_BASE_URL`; the seed script should verify every `/media/...` path resolves. 8 images are 404 on the live site too (listed in `data/crawl-report.md`).
- 2026-12-15 chrome: nav/dropdown text measured at **14px** on the live site (doc 05 said 18); header 88px desktop / 63px mobile + tablet (desktop layout from `lg`=1024, switch point between 768 and 1280 not yet verified); announcement bar 57px / 200px.
- Announcement text lives in Setting `announcement` = `{title, offer, buttonLabel, href}` (default in `src/lib/settings.ts`; empty title hides the bar). Button links to `/coupon/` (live uses a popup, `href="#"`). Dismiss is per browser session (sessionStorage).
- Live bar title/offer rotate/animate; ours is static text. Cart count is a constant 0 until V2. Pin/cart/Facebook/TikTok icons are inline SVGs (Font Awesome glyph paths) to avoid a dependency. Footer year is a constant (2026) to keep the layout static under `cacheComponents`.


## V1·4 readiness (analyst notes, 2026-12-15)
- Setup done: local DB (`npx prisma dev -d -n voltacrest`, port 51214), `.env` (git-ignored), migrations `init` + `inventory_kind` applied with `migrate deploy` (`migrate dev` fails on the shadow DB; write migrations by hand), `npm run seed` is idempotent. Seeded: 16 carts, 61 inventory units, 22 accessories, 15 categories, Settings `home` and `announcement`.
- Cart prices are parsed from the displayed price block (source of truth; JSON-LD and `prices.msrp` disagree). 14/16 carts parse fully; `the-beast-le` and `pro-stretch-6-seats` have non-standard blocks (no factory/monthly/coupon) and also lack options and gallery images.
- Crawl gap: `/product/the-beast-4x4/` is 200 on live and linked from the home grid, but has no record in `data/products.json`. Crawl it before building the product page.
- The crawl's "accessory" kind includes 61 inventory units; modelled with `CategoryKind.INVENTORY`. There is no year or VIN field; year is in the name.
- Accessory categories 248, 249, 250, 255, 423, 471 are unnamed WP term ids and are not mapped. Seats are unknown for beast, security-cart and utility-cart (client to confirm). 8 crawled images failed (FF6 colours, ff4/w7 product images).
- Seed stores raw HTML descriptions: sanitize at render in V1·4.
- Not yet existing: `src/lib/redirects.ts`. Live measurements: container is 1280px (not 1200), FAQ column 1140px with #e8e8e8 rows, correct `docs/05` when next edited.
- Nothing is committed.
- 2026-12-15: Quote form lives inline on /cart/ and /checkout/ (no extra route). Finance form collects no SSN, income or card data; a full application is V2/handled by the lender.


## V1·8 log (release engineer, 2026-12-15/16)
Done (fixes only):
- `src/lib/redirects.ts` + `redirects()` and `headers()` in `next.config.ts` (CSP, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, HSTS; `upgrade-insecure-requests` only on Vercel so a local `next start` over http still works). `src/app/sitemap.ts` (354 URLs from the same loaders as the pages), `src/app/robots.ts` (blocks /admin/, /api/, /cart/, /checkout/), `/api/health/` (DB check, 200/503).
- Root metadata still said "Create Next App" and had no `metadataBase`: fixed.
- `submitConfiguration` (product page ADD TO CART / coupon dialog) had no honeypot and no rate limit: added both.
- `npm audit`: 7 high → 0 via `overrides` (effect, zod) in package.json.
- Build failure from the admin shell (`usePathname` in Sidebar/MobileNav outside Suspense, introduced by the V1·7 session working in parallel): wrapped both in `<Suspense>` in `src/app/admin/(panel)/layout.tsx`.
- Home: each card element is built once and reused by every tab (page HTML 220 → 200 KB).
Verified on a production build (`next start`): headers, redirects, robots, sitemap, health, `/admin/**` redirects to login without a cookie, contact form → Submission row (test row deleted).

Lighthouse (mobile, local production build, machine under load, runs vary a lot):
- Home: performance 76 / 82 / 85, LCP 1.6–3.1 s, TBT 470–690 ms, CLS 0; accessibility 87; best-practices 100; SEO 100.
- /product/w5/: performance 74–88, LCP 2.0 s, TBT 470–1350 ms, CLS 0; accessibility 93; SEO 100.
- NOT met: performance ≥ 90 on mobile and home JS < 150 KB gzipped (home loads ~218 KB gzipped script, about half is React + Next runtime; no single oversized library found, Leaflet is a separate lazy chunk). Further work means splitting client components or dropping Radix from the header, which is refactoring, not a fix, so it is left open for a decision.
- Accessibility below 100 is colour contrast and heading order on pixel-matched live styles; changing them would break parity, so left as is (client decision).

Blockers for the deploy (need the client or the user, not code):
1. `public/media/` (~700 MB) is gitignored; a Vercel build from git has no images. Decide object storage (Blob/R2/S3), upload, add the `MEDIA_BASE_URL` prefix (planned in the 2026-12-15 media decision) and make the seed verify `/media/...` paths. This is the one real ship blocker.
2. No Vercel project, git remote, Neon database or Resend account in this environment (questions 1–2: domain/DNS owner, email samples). So steps 1, 3, 4, 5, 6, 7 of docs/09 Deployment were not run and the form → dashboard → email test on a preview URL is NOT done. Locally the form → dashboard half works; email is untested because `RESEND_API_KEY` is not set (lead shows emailSent=false).
3. Env vars for Vercel: DATABASE_URL, AUTH_SECRET (new), ADMIN_EMAIL, ADMIN_PASSWORD_HASH (single-quoted only in .env files, not in the Vercel UI), RESEND_API_KEY, MAIL_FROM, MAIL_TO, BLOB_READ_WRITE_TOKEN, NEXT_PUBLIC_SITE_URL (sitemap/canonical use it; locally it is localhost).
4. Seed in production: `npx prisma migrate deploy && npx prisma db seed` (the package.json `seed` script is `node --no-warnings prisma/seed.ts`; add `prisma.seed` config or run `npm run seed` against the Neon URL).

## Multi-category shop (2026-12-16)

Client decisions: the site sells everything (golf carts, e-bikes, Banshees, ATVs, dirt bikes, cars, parts); the client has rights to the exported listings and photos; car listings will come later. This overrides the pixel-parity rule (CLAUDE.md #2) for the home page, header and `/shop/`.

Built:
- ✔ `scripts/import-shop.mjs`: `products/*.csv` → `data/shop-products.json` (693 products) + `public/media/shop/` (4,095 WebP, ~470 MB). Source stores' emails, phones and names stripped from text. Report: `data/shop-import-report.md`.
- ✔ Category kind `SHOP` (migration `20261216120000_shop_kind`), seeded; editable in `/admin/products`.
- ✔ `/shop/`, `/shop/<category>/` (search, brand, sort, pages), shop product pages under `/product/<slug>/` with quote form.
- ✔ Home hero slider (original offer + 2 slides), scroll parallax (CSS only; Firefox shows still images), category grid. Free photos credited in `data/image-credits.json`.
- ✔ `/shop/` no longer redirects to `/shop-all/`. Header uses the slide-out menu below 1280px. Footer sideways scroll at 1024px fixed.

Open:
- ☐ Some supplier photos show another business's sign or phone number (e.g. FEMOTORSPORT stand, "Robinson Golf Car Supply"). Needs a photo review.
- ☐ Car parts copy quotes euro retail prices and the listings look written for Europe: confirm the prices are USD.
- ☐ Items with no usable price show "Call for price" (see import report).
- ☐ Cars category has no listings yet (enquiry form shown).
- ☐ Image storage for deployment (existing blocker) now also covers `public/media/shop/`.

## Home page additions (2026-12-16, requested by the project owner)
These depart from live-site parity on `/` on purpose.
- Product bands after the golf cart lineup: e-bikes, dirt bikes, Banshees, ATVs & UTVs, mini bikes & go-karts, parts. Products are picked by slug in `src/app/(site)/page.tsx`.
- The MotorHead Garage video section on the home page is replaced by a brand band with `public/images/home/brand-lineup.png` (composed from our own cart cut-outs). The new copy ("Built for every ride" ...) needs client approval.
- Scroll-triggered entrance animations (`src/components/home/scroll-reveal.tsx`); off with "reduce motion".
- Replaced 2026-12-16: on 10 dirt bike listings, photos showing another business's name and phone number were dropped (`data/shop-photo-picks.json`, also applied to the local DB; run the same on production if it was seeded before). OPEN, client decision: the kept shots come from the same source, so confirm the right to use them, or supply own photos. Several of these listings now have only close-up or top-down views.
- Checked at 390 / 768 / 1440: no sideways scroll, all animations fire; build and lint pass.

## 2026-12-16: rebrand to Volta Crest (client decision)
- Name "Volta Crest", email info@voltacresteshop.com, default domain voltacresteshop.com (`src/lib/brand.ts`). Old phone 423-722-5789 removed, email only. This overrides the parity rule for brand, contacts and logo.
- `scripts/rebrand.mjs` rewrites data/*.json and the DB; run it again after any re-crawl. Text wordmark replaces the old logos. Old Facebook/TikTok links and "Managed by Digital Engage" removed.
- Merger announcement post unpublished and 301'd to /blog/.
- Open for client: dealer location phones/addresses, "90+ stores", Made in Tennessee badge, employee-owned and Made-in-USA copy, Wells Fargo financing text, legal pages, customer reviews naming Cart Nation.
- Spelling changed to "Volta Creste" to match the client logo (text, data, database, coupon image).

- 2026-12-16 decision (client request, differs from live): announcement title types in letter by letter and replays every 9s (off with reduced motion). Local store coupon is applied to ADD TO CART / coupon requests (dialog, lead payload `couponApplied` + `totalWithCoupon`); /cart/ and /checkout/ say so. Coupons end after 2026-12-31 Eastern (`src/lib/coupons.ts`).
- 2026-12-16 decision (client request, differs from live): hero slide text flies in line by line on page load and on every slide change (off with reduced motion).

## 2026-12-16: reading layout and location phones (requested by the project owner)
- Body text is justified from 640px up (left-aligned on phones), and paragraphs on content pages have spacing again (`globals.css`: `.rich`, `.copy`). Departs from live-site parity on purpose.
- Phone numbers removed from location pages: `data/locations.json`, the local DB and `scripts/rebrand.mjs`. Numbers entered later in the dashboard show again. Run `node scripts/rebrand.mjs` on production if it was seeded before.
- About Us: FAQ questions and answers given headings and paragraphs, stuck loading spinner removed (`data/pages.json` and the local DB; repeat on production if seeded before).

## 2026-12-16: header, menus and footer redesign (requested by the project owner)
Departs from live-site parity on purpose.
- Desktop (1024px up): logo and company links on top, category bar below with Home, Golf Carts, E-Bikes, Dirt Bikes, Banshees, ATVs & UTVs, Go-Karts, Cars, Parts, Accessories. Product categories show products, then "View all". "Shop All" left the header; it is in the mobile menu and footer.
- Phones and tablets: menu button, centred logo, locate and cart; white drawer with one section open at a time.
- Footer: brand row, then four link columns of six links each. Menu picks live in `src/lib/shop-picks.ts` (also used by the home bands).
- Old inventory filter URLs returned 404: menu links to the inventory pages now, and `src/lib/redirects.ts` redirects the old ones.
- Checked on a production build at 390 / 768 / 1024 / 1600: no sideways scroll, menus and footer render; build and lint pass.

## 2026-12-16: cart, orders and manual payment (project owner decision)

- Spec: `docs/10-orders-checkout-spec.md`. Replaces the 2026-12-15 "no payments" decision for manual payment only; gateway stays V2.
- Flow: order, admin confirms stock and delivery fee, customer pays and uploads receipt, admin verifies, unit marked sold.
- All priced products, worldwide, full or 30% deposit, 48 h hold. Status: built 2026-12-17 (cart + fly animation, checkout, order page, receipt upload, admin Orders and Payments, blocked countries). Tested end to end on a production build: add, order, confirm, pay deposit, upload receipt, approve, cancel releases the unit. 2026-12-17 re-test (dev server): validation (address, method, terms), fake file rejected, over-limit amount rejected, second order on a reserved unit blocked, quantity + coupon pricing, reject receipt with reason then re-upload, full payment -> Paid -> SOLD on the product page, dispatch, deliver, cancel from New, blocked countries hidden from checkout. Fixed: admin forms kept no typed values after an error; times now show their zone (customer UTC, admin ET); stale checkout error cleared when the cart changes. Not tested: 390/768 visually (static check only), emails (no RESEND_API_KEY locally), server-side rejection of a blocked country (code reviewed).
- Known issue (older than this feature): on a production build, after any `updateTag("products")` (even a plain product save in admin) dynamic routes such as `/product/[slug]` can return 500 until restart. Orders avoid that tag. Needs a look before launch.
- Risk: if the DB is unreachable during `next build`, catalog pages silently fall back to the JSON files (no single-unit flags). Build with the DB up.
- Before launch: run the migration on production, set `AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`; the terms checkbox still links the old /terms-of-use/ and /returns-and-refunds/ pages.
- Open for client: account details per payment method, restricted country list, approval of terms and refund policy.

## 2026-12-16: WordPress-style admin (requested by the project owner)
- Top admin bar, collapsible left menu with submenus, status tabs and row actions on lists, two-column editors with a Publish box, category filter on Products. Colours from the logo; Barlow + Inter (not preloaded, so the public site does not download them).
- New dependencies: `chart.js` (dashboard charts, replaces the hand-made SVG), `three` (speedometer on login and dashboard, loaded on demand, still with reduced motion), `@types/three` (dev).
- Checked: build and lint pass; no page-level sideways scroll at 390/768/1440 on dashboard and products. Wide tables scroll inside their box on phones.
- Not done on purpose: media library, bulk actions, draggable widgets, `/admin/home`.
- Open: logo reads "GULF CARS" and shows Toyota and Mercedes badges; confirm with the client.

- 2026-12-16 (client request, not on live site): /compare-bikes/ compares electric (Sur-Ron, Talaria, E-Ride) and dirt bikes using each listing spec table; linked as "Compare Bikes" in the header and drawer. Client confirmed the filled-in Beast LE and Pro Stretch prices.

- 2026-12-16: scanned the 132 bike listings; replaced 5 wrong summaries (4 had a quad engine spec, 1 had another model year) with the opening of each own description (data file + local DB). Open: KTM SX 150 2014 description says four-stroke, summary two-stroke.

- ✔ 2026-12-17 scooters: new SHOP category `scooters` (menu after Go-Karts, `/shop/scooters/`, home band `ScooterFeature` before Parts). Unsplash photos credited in data/image-credits.json. No listings yet, so the category page shows the quote form; run `npm run seed` to create the category row in the DB. Not live-site parity (new product line).

- ✔ 2026-12-18 category grid (`src/components/shop/category-grid.tsx`, home + `/shop/`): bento layout instead of 5 equal columns, because 11 tiles left an orphan. 11 categories + a "Shop all" tile = 12 = 1 large (Golf Carts, 2×2) + 1 wide (Mini Bikes & Go-Karts, 2×1) + 10 small, a gap-free 4×4 at lg and 2 columns below. Checked tile geometry at 1280 container and 2-col 692 px (no gaps); 390 px only simulated, not on a real device. Decision: did not split Mini Bikes & Go-Karts into two categories (URL `/shop/mini-bikes-go-karts/` and product data are shared with the Go-Karts nav link). Not live-site parity (client asked).
