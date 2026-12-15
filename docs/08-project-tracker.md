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
- ☐ Product listing/series pages, product detail page
- ☐ Accessories pages, compare page
- ☐ Locations index (map + search), state and city pages
- ☐ Blog index + post page
- ☐ Content pages (about, financing, help, legal, wells-fargo)
- ☐ Forms: contact, quote, finance, appointment → Submission + email
- ☐ Cart/checkout stubs that route to quote form
- ☐ Auth + admin layout
- ☐ Admin: Leads, Products, Posts, Locations, Pages, Settings

## Day 3 · Thursday
- ☐ Seed production data from crawl
- ☐ Visual QA vs live site at 390/768/1440
- ☐ Metadata, sitemap.xml, robots.txt, JSON-LD (Product, LocalBusiness, Article)
- ☐ 301 redirect map checked against 02-site-map.md
- ☐ Lighthouse pass on home + product
- ☐ Security checklist (09)
- ☐ Deploy to Vercel, env vars, SPF/DKIM
- ☐ Handover notes, admin credentials via secure channel

## Parity log (a page is done only when it has a ✔ line)
Format: `/path/ — parity ✔ 390/768/1440 — date`. 
- Global chrome (announcement bar, sticky header + Shop/Accessories dropdowns, mobile drawer, footer incl. blue financing band) — parity ✔ 390/768/1440 — 2026-12-15

- / (home) — parity ◐ — 2026-12-15 (NOT ✔). Matched: 1440 all anchors within ±2px of live (page height 11744 vs 11724); 768 and 390 match through hero, lineup, tabs/list and rebate structure; footer is 3-column at 768. Remaining differences: (1) 768/390 vertical offsets after the rebate card could not be measured reliably (live iframe numbers at 390 had a constant ~102px offset), 390 total height 17618 vs live 17287; (2) banner overlay is bg-black/45, not measured against live; (3) footer bottom ~20px taller than live at 1440; (4) footer at 390, hover and open states not compared; (5) pill text wrapping at 390 not compared. Lighthouse: desktop 0.98–1.0; mobile 0.85 / 0.81 / 0.90 after content-visibility on lower sections (earlier runs 0.79–0.98). TBT 380–560 ms, from react-dom hydration plus ~97KB RSC payload (all six tabs' cards are serialized). Target ≥ 90 is NOT reliably met. Next idea: send only the active tab's cards in the RSC payload.

## Decisions
- Home content comes from `Setting` key `home`, falling back to `data/home.json`; card name and bullet lines come from `Product` when the row exists. Nothing is seeded yet.
- FAQ answers render as plain text (`answerText`), so no HTML is injected. The crawled answers contain no links.
- Banner photos and the rebate photo (`public/media/home/banners/*.jpg`, `rebate/cta-img.jpg`) were missing from the crawl and were fetched from the live site (read-only).
- "Shop Now" goes to `/shop-golf-carts/` (the crawl has it without a trailing slash).
- Duplicate "The Beast" card kept as on the live site (question 6).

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

## Decisions log
- 2026-12-15: Single Next.js app, Postgres + Prisma, Auth.js, Resend, Vercel.
- 2026-12-15: V1 has no payments; cart and checkout route to a quote form.
- 2026-12-15: Leaflet/OSM for the map to avoid API keys.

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
