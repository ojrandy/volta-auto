# prompt.md — Kickoff prompts

Paste a prompt into a fresh Claude Code session opened in this folder. Each prompt is self-contained, ordered, and ends with a verification step. Run one stage at a time and check the result before the next.

Conventions used in every prompt: read `CLAUDE.md` and the named docs first; keep it simple; run `npm run build` at the end; update `docs/08-project-tracker.md`.

## PARITY LOOP (append to every front-end prompt)
```
PARITY LOOP — the result must be indistinguishable from the live page.
1. BEFORE coding: open the live URL with Claude in Chrome (read-only; never submit forms, add to cart or sign in). For each element you will build, read getComputedStyle (font, size, weight, line-height, colour, background, radius, shadow, width x height, spacing) and screenshot it. Save to docs/reference/.
   - See a whole desktop page: document.body.style.zoom = 0.4, then scroll + screenshot.
   - See 390 / 768 px: replace the body with <iframe src="<path>" style="width:390px;height:560px;border:0"> (the window itself cannot be resized).
2. Build with tokens from docs/05. No guessed values.
3. AFTER coding: open the same page on localhost and on the live site and compare at 390, 768, 1440 — layout, spacing, font weight, colours, image crops, hover/open/close states, sticky behaviour.
4. Fix every visible difference, repeat step 3 until none remain.
5. Add "<path> — parity ✔ 390/768/1440 — <date>" to the Parity log in docs/08. If you cannot reach parity, list the exact remaining differences instead.
```

---

# V1 — Public site + dashboard (deadline Thu 2026-12-17)

## V1·0 — Database & tokens (≈45 min)
```
Role: senior Next.js engineer. Read CLAUDE.md, docs/04, docs/05, docs/06 first.

Task:
1. Create prisma/schema.prisma exactly from docs/06 (Postgres). Add src/lib/db.ts (singleton client).
2. Create .env.example from the variable list in docs/04. Do not create real secrets.
3. Wire Open Sans with next/font and put the colour/type tokens from docs/05 in src/app/globals.css under @theme.
4. Add shadcn/ui init (neutral base) and only the primitives we need now: button, input, table, dialog, sheet, accordion, tabs.

Constraints: no extra libraries; no component yet beyond tokens; strict TypeScript.
Done when: `npx prisma validate` and `npm run build` pass, and the home route renders with Open Sans.
```

## V1·1 — Content crawl (≈90 min)
```
Role: data-migration engineer. Read CLAUDE.md, docs/02.

Task: write scripts/crawl.mjs (Node, Playwright or fetch+cheerio, whichever is simpler) that reads the live sitemaps at https://golfcarts.com/{page,post,product,locations,product_cat}-sitemap.xml and writes to data/:
 - products.json (slug, name, category, prices, promo text, description HTML, image URLs, video URLs, rating, reviewCount)
 - posts.json (slug, title, date, category, excerpt, body HTML, cover)
 - pages.json (slug, title, seo title/description, body HTML)
 - locations.json (slug, name, state, city, address, phone, hours, lat, lng)
Also download images to public/media/<type>/<slug>/ and rewrite URLs to /media/.... Use the SAME photos, logos, icons and badges (Made in Tennessee, card logos, social icons) as the live site, at the largest available size.
Extra capture rules: FAQ answers are collapsed in the DOM — read every answer; for each product capture the full configurator (all option groups, choices, price deltas, swatch colours, price labels verbatim as priceBlock), every gallery image, YouTube URLs, related products, and the home-page content (hero, 6 banners with taglines, rebate card, About text, FAQs, financing legal text, footer text) into data/home.json. Also save a full-page reference screenshot of each template page type at 390/768/1440 into docs/reference/.

Constraints: read-only GET requests, 1 request per 300 ms, identify as a generic client, never submit forms or hit /cart, /checkout, /my-account. Sanitize HTML with an allow-list. Log counts and failures to data/crawl-report.md.
Done when: report shows ≥15 cart products, ≥60 posts, ≥140 locations, and a spot check of 3 files matches the live pages.
```

## V1·2 — Layout shell (≈60 min)
```
Role: front-end engineer matching an existing design. Read CLAUDE.md, docs/02 (Global chrome), docs/05.
Open https://golfcarts.com in the browser tool for visual reference (read-only).

Task: in src/app/(site)/layout.tsx build the announcement bar (dismissible, text from Setting with a default), sticky header (logo, nav with Shop and Accessories dropdowns, Locate, cart icon with count), mobile drawer, and footer. Use the exact nav labels and hrefs from docs/02. Use the logos downloaded by the crawler.

Constraints: server components except dropdown/drawer/dismiss; no raw hex; keyboard accessible.
Done when: screenshots at 390 / 768 / 1440 px are visually the same as the live header/footer, build passes.
```

## V1·3 — Home page (≈90 min)
```
Role: front-end engineer. Read CLAUDE.md, docs/02 (Home page sections), docs/05.

Task: build src/app/(site)/page.tsx with ALL sections in the order listed in docs/02 "Home page sections": hero with SHOP NOW; H2 + 4 pills + series tabs + 15-card product grid; rebate card + About column; MotorHead Garage video (click-to-load YouTube); six full-bleed model banners; outlet finder band + "Want to see more?" card; 10-question FAQ accordion; blue financing band; footer. Content from data/home.json via Setting; products from the DB. One ProductCard, one Pill button, one Banner component.

Constraints: copy text verbatim from the live site; hero image next/image with priority; only tabs, accordion and video loader are client components.
Done when: parity loop passes at 1440 / 768 / 390 and is logged; Lighthouse performance ≥ 90.
```

(Append the PARITY LOOP block to this prompt.)

## V1·4 — Catalog pages (≈2 h)
```
Role: full-stack engineer. Read CLAUDE.md, docs/02, docs/06.

Task: implement from the DB, using the same paths as docs/02:
 - /shop-all/, /2-4-seater-golf-carts/, /6-seater-golf-carts/, /performance-series/, /cloud-series/, /vision-series/, /compare-beast-carts/, /specialty-carts/, inventory pages (new / pre-owned) and accessory category pages.
 - /product/[slug]/ rebuilt as the live configurator described in docs/02 "Product page anatomy": gallery with thumbnails strip, sticky right column with price block, pay-in-full price, local store coupon with ZIP finder, Finance Now, Secure Checkout bar, Download Info Sheet, option groups (swatches, radios, checkboxes, salesperson select) that update the total live from Product.options, ADD TO CART and GET MY LOCAL COUPON (both save the chosen configuration + total as a Submission and show a confirmation), FIND A RETAILER, videos, description, related products.
 - /compare-carts/ comparison table.
Add generateMetadata and Product JSON-LD.

Constraints: static generation with revalidation; no client-side data fetching; 404 for unpublished.
Done when: every product slug in data/products.json renders, build passes, the W5 page passes the parity loop at all three widths (including option selection and total updating).
```

(Append the PARITY LOOP block to this prompt.)

## V1·5 — Locations & blog & content pages (≈2 h)
```
Role: full-stack engineer. Read CLAUDE.md, docs/02.

Task: /locations/ (Leaflet + OSM map with markers, search by zip/state/city, "use my location"), /locations/[state]/ and /locations/[state]/[city]/ with LocalBusiness JSON-LD; /blog/ (paginated) and flat post URLs /[slug]/ ; content pages (about-us, financing, wells-fargo, help, returns-and-refunds, terms-of-use, privacy-policy, request-appointment, product-registration, coupon pages) from the Page table.

Constraints: map loaded client-side only, lazy; routing must not shadow other top-level routes (resolve [slug] after known routes, 404 otherwise); sanitize HTML before render.
Done when: 5 random old URLs per type from docs/02 resolve with the same path and the correct title.
```

## V1·6 — Forms & email (≈60 min)
```
Role: backend-minded engineer. Read CLAUDE.md, docs/07, docs/09.

Task: Zod schemas and Server Actions for contact, quote, finance, appointment, registration forms, each: honeypot, in-memory rate limit per IP, insert Submission, then send email via Resend to MAIL_TO (and a confirmation to the sender), set emailSent. Success and error states in the UI. /cart/ and /checkout/ render a friendly page that leads to the quote form.

Constraints: DB write before email; never expose provider errors to the user; no payment fields anywhere.
Done when: submitting each form creates a row, sends mail (or marks emailSent=false when RESEND_API_KEY missing), and invalid input shows field errors.
```

## V1·7 — Dashboard (≈3 h)
```
Role: full-stack engineer. Read CLAUDE.md, docs/07, docs/09.

Task: Auth.js credentials login for the seeded admin (prisma/seed.ts creates it from ADMIN_EMAIL + ADMIN_PASSWORD_HASH). Build /admin with sidebar and these screens exactly as specified in docs/07: Overview, Leads, Products, Posts, Pages, Locations, Settings. Every page and every Server Action verifies the session. Image upload to Vercel Blob with type/size checks. Every save calls revalidatePath for affected public routes.

Constraints: shadcn tables/forms only; no roles, no charts, no extra pages; hard deletes ask for confirmation.
Done when: the five acceptance checks in docs/07 pass manually and logged-out access to any /admin path or action is rejected.
```

## V1·8 — Seed, SEO, security, ship (≈half day)
```
Role: release engineer. Read CLAUDE.md, docs/08, docs/09.

Task: write prisma/seed.ts loading data/*.json; add sitemap.ts, robots.ts, trailingSlash, redirects from src/lib/redirects.ts, security headers; run the checklist in docs/09 and tick items in the file; run Lighthouse on home and W5; fix what is below target; deploy steps from docs/09; update docs/08.

Constraints: no new features; fixes only.
Done when: the checklist is fully ticked or each unticked item has a written reason, preview deploy works end-to-end (form → dashboard → email).
```

---

# V2 — Commerce & logistics (after launch)

## V2·0 — Decide before coding
```
Role: system analyst. Read docs/01, docs/06.
Produce a one-page decision memo (add to docs/08) covering: payment gateway (the old site used Authorize.net CIM; compare with Stripe on fees, financing support, and client's existing merchant account), tax (AvaTax vs Stripe Tax vs flat per-state table), delivery/pickup model per dealer location, and refund policy mapping. Recommend one option per item with cost and risk. No code.
```

## V2·1 — Orders & checkout
```
Role: senior full-stack engineer. Read CLAUDE.md, docs/06, the V2·0 memo.
Task: add Order, OrderItem, Payment models (migration). Build cart (server-persisted by cookie id), checkout (address, pickup location, payment via the chosen gateway's hosted fields so card data never touches our server), webhook route with signature verification and idempotency, order confirmation page and email.
Constraints: never store card data; all totals computed server-side from DB prices; amounts in cents from this stage; test mode only until the client signs off.
Done when: a test-mode purchase creates a paid Order, emails both parties, and a replayed webhook does not double-process.
```

## V2·2 — Tax, coupons, financing
```
Role: senior full-stack engineer. Task: implement tax per V2·0 decision; Coupon model with validation (dates, usage limit, minimum) and the existing December Clearance code flow; financing application form that stores the application securely and notifies the dealer, with sensitive fields encrypted at rest.
Constraints: no SSN/DOB in logs or emails; coupon math server-side only.
Done when: unit tests cover coupon and tax edge cases and pass.
```

## V2·3 — Admin orders & inventory
```
Role: full-stack engineer. Task: Orders list/detail in /admin (status flow PAID → READY → DELIVERED / REFUNDED), refund action through the gateway, inventory counts per product and location with low-stock flag, CSV export, multi-user roles (OWNER, STAFF) with an audit log for price and refund changes.
Done when: STAFF cannot refund or edit prices; every such action is in the audit log.
```

## V2·4 — Hardening & growth
```
Role: SRE + SEO engineer. Task: Upstash rate limiting, Sentry errors, uptime check on /api/health, Search Console submission and redirect audit against the old sitemap, Core Web Vitals review, accessibility audit (WCAG 2.1 AA), dependency update policy.
Done when: no 404s for any old sitemap URL, CWV pass on mobile, zero critical a11y issues.
```
