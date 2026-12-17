# Graph Report - voltacrest  (2026-12-17)

## Corpus Check
- 240 files · ~814,751 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1303 nodes · 3746 edges · 66 communities (60 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b19381fd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cn
- catalog.ts
- product/[slug]/page.tsx
- crawl.mjs
- listingMetadata
- brand.ts
- listing-pages.tsx
- mobile-drawer.tsx
- (site)/page.tsx
- next
- forms.ts
- import-shop.mjs
- dependencies
- [category]/page.tsx
- components.json
- devDependencies
- requireAdmin
- seed.ts
- faq-list.tsx
- listings.ts
- compilerOptions
- 08 · Project Tracker
- V1 — Public site + dashboard (deadline Thu 2026-12-17)
- 20261215162211_init/migration.sql
- db.ts
- configuration.ts
- 02 · Site Map & Content Inventory
- configurator.tsx
- overrides
- rebrand.mjs
- 10 · Orders & Checkout Spec (manual payment)
- admin-sidebar.tsx
- content.ts
- 01 · Project Overview
- actions/orders.ts
- InventoryListing
- cart.ts
- CLAUDE.md — golfcarts.com rebuild (voltacrest)
- 05 · Design System & Parity Protocol
- Crawl report
- 03 · Architecture
- 07 · Dashboard Spec (V1)
- 04 · Tech Stack
- eslint.config.mjs
- listingMetadata
- scripts
- add-to-cart.tsx
- (site)/layout.tsx
- 06 · Data Model (V1)
- leaflet
- README.md
- AGENTS.md
- Shop import
- compare-bikes/page.tsx
- shop.ts
- 09 · Security, SEO & Deployment
- ColumnsListing
- login/page.tsx
- { GET, POST }
- next.config.ts
- upload.ts
- checkout/page.tsx
- src/auth.ts
- prisma

## God Nodes (most connected - your core abstractions)
1. `next` - 92 edges
2. `requireAdmin()` - 71 edges
3. `cn()` - 61 edges
4. `react` - 59 edges
5. `listingMetadata()` - 48 edges
6. `Button()` - 45 edges
7. `PageHeader()` - 35 edges
8. `db` - 30 edges
9. `lucide-react` - 30 edges
10. `money()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Day 2 · Wednesday` --references--> `requireAdmin()`  [INFERRED]
  docs/08-project-tracker.md → src/server/admin.ts
- `V1·8 log (release engineer, 2026-12-15/16)` --references--> `submitConfiguration()`  [INFERRED]
  docs/08-project-tracker.md → src/server/actions/configuration.ts
- `Decisions` --references--> `submitConfiguration()`  [INFERRED]
  docs/08-project-tracker.md → src/server/actions/configuration.ts
- `10 · Orders & Checkout Spec (manual payment)` --references--> `liveAvailability()`  [INFERRED]
  docs/10-orders-checkout-spec.md → src/server/actions/orders.ts
- `Security checklist (V1 gate)` --references--> `requireAdmin()`  [INFERRED]
  docs/09-security-and-deploy.md → src/server/admin.ts

## Import Cycles
- None detected.

## Communities (66 total, 6 thin omitted)

### Community 0 - "cn"
Cohesion: 0.05
Nodes (117): chart.js@^4.6.3, class-variance-authority@^0.7.1, chart.js, class-variance-authority, react, fmt, LeadsPage(), STATUSES (+109 more)

### Community 1 - "catalog.ts"
Cohesion: 0.15
Nodes (19): Decisions, build(), Crawl, CrawlOption, fromCrawl(), fromRow(), mapOptions(), parseBodyTabs() (+11 more)

### Community 2 - "product/[slug]/page.tsx"
Cohesion: 0.26
Nodes (12): generateStaticParams(), jsonLd(), ProductPage(), stripHtml(), videoId(), Props, VideoLoader(), ProductGallery() (+4 more)

### Community 3 - "crawl.mjs"
Cohesion: 0.12
Nodes (42): args, bestImgSrc(), bgUrl(), bigOf(), browserPass(), CACHE, chain, clean() (+34 more)

### Community 4 - "listingMetadata"
Cohesion: 0.10
Nodes (19): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page() (+11 more)

### Community 5 - "brand.ts"
Cohesion: 0.18
Nodes (8): archivo, barlow, inter, metadata, openSans, roboto, SITE_NAME, SITE_URL

### Community 6 - "listing-pages.tsx"
Cohesion: 0.14
Nodes (19): generateMetadata(), Page(), generateMetadata(), Page(), CardGrid(), CompareBuilder(), CompareColumn(), FaqList() (+11 more)

### Community 7 - "mobile-drawer.tsx"
Cohesion: 0.29
Nodes (17): MobileNav(), LeadDrawer(), CartDrawer(), MobileDrawer(), Section(), Sheet(), SheetClose(), SheetContent() (+9 more)

### Community 8 - "(site)/page.tsx"
Cohesion: 0.10
Nodes (23): generateMetadata(), Home(), PARTS_PICKS, SHOWCASES, SLIDES, HeroSlider(), subscribe(), ModelCard() (+15 more)

### Community 9 - "next"
Cohesion: 0.13
Nodes (21): next, CartLink(), CartIcon(), Column(), DesktopNav(), MenuProductItem(), PinIcon(), SiteHeader() (+13 more)

### Community 10 - "forms.ts"
Cohesion: 0.20
Nodes (12): QuoteLanding(), ACTIONS, SiteForm(), SubmissionForm(), CouponOnly(), SITE_EMAIL, Field, FormKey (+4 more)

### Community 11 - "import-shop.mjs"
Cohesion: 0.08
Nodes (19): RFC-4180, ALLOWED, BRANDS, cleanHtml(), counts, files, jobs, notes (+11 more)

### Community 12 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, @hookform/resolvers@^7.0.20, lucide-react@^1.92.0, next@16.5.1, next-auth@^5.0.0-beta.32, @prisma/client@^7.10.1, radix-ui@^1.8.4 (+17 more)

### Community 13 - "[category]/page.tsx"
Cohesion: 0.15
Nodes (17): lucide-react, ALL, CategoryPage(), generateMetadata(), lookup(), one(), Query, Results() (+9 more)

### Community 14 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 15 - "devDependencies"
Cohesion: 0.09
Nodes (30): devDependencies, cheerio@^1.2.0, playwright-core@^1.66.0, sanitize-html@^2.18.2, sharp@^0.35.6, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/leaflet@^1.9.23 (+22 more)

### Community 16 - "requireAdmin"
Cohesion: 0.05
Nodes (85): zod, cell(), GET(), GET(), FormState, leadFilters(), blockedSchema, cartLineSchema (+77 more)

### Community 17 - "seed.ts"
Cohesion: 0.12
Nodes (18): @prisma/adapter-pg@^7.10.1, ACCESSORY, CART_SERIES, db, home, INVENTORY, Json, keep() (+10 more)

### Community 18 - "faq-list.tsx"
Cohesion: 0.40
Nodes (4): radix-ui, FaqAccordion(), Props, Faq

### Community 19 - "listings.ts"
Cohesion: 0.25
Nodes (19): AccessoryItem, getAccessoryPage(), getCardsPage(), getColumnsPage(), getModelsPage(), getPage(), HEADINGS, load() (+11 more)

### Community 20 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 21 - "08 · Project Tracker"
Cohesion: 0.09
Nodes (21): 08 · Project Tracker, 2026-12-16: cart, orders and manual payment (project owner decision), 2026-12-16: header, menus and footer redesign (requested by the project owner), 2026-12-16: reading layout and location phones (requested by the project owner), 2026-12-16: rebrand to Volta Crest (client decision), 2026-12-16: WordPress-style admin (requested by the project owner), Day 1 · Tuesday, Day 2 · Wednesday (+13 more)

### Community 22 - "V1 — Public site + dashboard (deadline Thu 2026-12-17)"
Cohesion: 0.11
Nodes (18): PARITY LOOP (append to every front-end prompt), prompt.md — Kickoff prompts, V1·0 — Database & tokens (≈45 min), V1·1 — Content crawl (≈90 min), V1·2 — Layout shell (≈60 min), V1·3 — Home page (≈90 min), V1·4 — Catalog pages (≈2 h), V1·5 — Locations & blog & content pages (≈2 h) (+10 more)

### Community 23 - "20261215162211_init/migration.sql"
Cohesion: 0.12
Nodes (25): "AdminUser", AdminUser_email_key, "Category", Category_slug_key, "Location", Location_slug_key, Location_state_idx, "Page" (+17 more)

### Community 24 - "db.ts"
Cohesion: 0.16
Nodes (16): GET(), globalForPrisma, Base, LABEL, run(), SubmissionType, submitAppointment(), submitContact() (+8 more)

### Community 25 - "configuration.ts"
Cohesion: 0.20
Nodes (14): configurationSchema, coordsSchema, zipSchema, findStoreByCoords(), findStoreByZip(), pick(), StoreResult, SubmitResult (+6 more)

### Community 26 - "02 · Site Map & Content Inventory"
Cohesion: 0.13
Nodes (14): 02 · Site Map & Content Inventory, Accessories, Blog, Cart products (/product/<slug>/), Commerce pages (V1 = stub, V2 = real), Contact facts (read from live pages), Content capture method, Content pages (+6 more)

### Community 27 - "configurator.tsx"
Cohesion: 0.30
Nodes (13): ConfirmDelete(), ConfirmDialog(), Intent, Props, Dialog(), DialogContent(), DialogDescription(), DialogFooter() (+5 more)

### Community 28 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, effect, zod

### Community 29 - "rebrand.mjs"
Cohesion: 0.17
Nodes (9): noPhones(), NUM, PHONE, PHONE_RULES, rebrand(), RULES, SKIP_KEYS, TEL (+1 more)

### Community 30 - "10 · Orders & Checkout Spec (manual payment)"
Cohesion: 0.13
Nodes (14): 10 · Orders & Checkout Spec (manual payment), Acceptance, Before taking real money, Build order, Customer flow, Dashboard additions, Data model (additions), Emails (+6 more)

### Community 31 - "admin-sidebar.tsx"
Cohesion: 0.19
Nodes (15): metadata, NEW_LINKS, PanelLayout(), Badges, Item, ITEMS, listeners, Menu_() (+7 more)

### Community 32 - "content.ts"
Cohesion: 0.06
Nodes (52): BlogPage(), metadata, BlogPageN(), generateStaticParams(), generateMetadata(), LocationsPage(), titleCase(), generateMetadata() (+44 more)

### Community 33 - "01 · Project Overview"
Cohesion: 0.20
Nodes (9): 01 · Project Overview, Deadline, Out of scope for V1, Parity requirement, Scope split, Source facts (from the live-site audit, 2026-12-15), Success criteria (V1), What (+1 more)

### Community 34 - "actions/orders.ts"
Cohesion: 0.14
Nodes (23): dateFmt, metadata, OrderPage(), OrderView(), ProofForm(), countryName(), names, Availability (+15 more)

### Community 35 - "InventoryListing"
Cohesion: 0.21
Nodes (9): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), InventoryListing(), swatchesBySlug() (+1 more)

### Community 36 - "cart.ts"
Cohesion: 0.20
Nodes (22): CartPage(), metadata, CartLines(), CartView(), CheckoutForm(), addLine(), CartLine, cartTotal() (+14 more)

### Community 37 - "CLAUDE.md — golfcarts.com rebuild (voltacrest)"
Cohesion: 0.22
Nodes (8): CLAUDE.md — golfcarts.com rebuild (voltacrest), Commands, Conventions, Definition of done (per task), Non-negotiables, Read first, Stack, Working rules for Claude

### Community 38 - "05 · Design System & Parity Protocol"
Cohesion: 0.22
Nodes (8): 05 · Design System & Parity Protocol, Accessibility baseline, Build rule, Colour (measured), Components, Layout, Parity protocol (mandatory for every UI task), Typography (measured)

### Community 39 - "Crawl report"
Cohesion: 0.25
Nodes (7): Counts, Crawl report, Data gaps, Failures (8), Images, Notes, Warnings (0)

### Community 40 - "03 · Architecture"
Cohesion: 0.29
Nodes (6): 03 · Architecture, Folder layout, Key decisions, Non-goals, Request flows, Shape

### Community 41 - "07 · Dashboard Spec (V1)"
Cohesion: 0.29
Nodes (6): 07 · Dashboard Spec (V1), Acceptance, Lead status flow, Rules, Screens, V2 additions

### Community 42 - "04 · Tech Stack"
Cohesion: 0.33
Nodes (5): 04 · Tech Stack, Deferred to V2, Environment variables, Installed packages (V1), Why not

### Community 43 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.1, eslint, eslint-config-next

### Community 44 - "listingMetadata"
Cohesion: 0.21
Nodes (12): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page() (+4 more)

### Community 45 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 46 - "add-to-cart.tsx"
Cohesion: 0.24
Nodes (14): AddToCart(), addWithAnimation(), productPhoto(), unavailable(), useLiveAvailability(), Configurator(), OptionField(), subscribe() (+6 more)

### Community 47 - "(site)/layout.tsx"
Cohesion: 0.26
Nodes (10): Announcement(), SiteLayout(), AnnouncementBar(), subscribe(), TypedTitle(), SiteFooter(), Announcement, DEFAULT_ANNOUNCEMENT (+2 more)

### Community 48 - "06 · Data Model (V1)"
Cohesion: 0.50
Nodes (3): 06 · Data Model (V1), Notes, Product configurator (`Product.options` JSON)

### Community 49 - "leaflet"
Cohesion: 0.50
Nodes (3): leaflet@^1.9.4, leaflet, LocationsMap()

### Community 50 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 53 - "compare-bikes/page.tsx"
Cohesion: 0.31
Nodes (8): GROUPS, metadata, Page(), BikeCompare(), CompareBike, BIKE_SPECS, bikeSpecs(), text()

### Community 54 - "shop.ts"
Cohesion: 0.18
Nodes (12): generateMetadata(), Props, Showcase(), ShopCard(), fromJson(), fromRow(), getShopItem(), getShopItems() (+4 more)

### Community 55 - "09 · Security, SEO & Deployment"
Cohesion: 0.18
Nodes (13): 09 · Security, SEO & Deployment, Backups & recovery, Deployment, Monitoring (minimal), Performance budget, Security checklist (V1 gate), SEO preservation, getProduct() (+5 more)

### Community 56 - "ColumnsListing"
Cohesion: 0.21
Nodes (9): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page() (+1 more)

### Community 57 - "login/page.tsx"
Cohesion: 0.31
Nodes (6): three@^0.187.0, three, LoginPage(), metadata, LoginForm(), Speedometer()

### Community 61 - "next.config.ts"
Cohesion: 0.40
Nodes (4): csp, nextConfig, securityHeaders, REDIRECTS

### Community 62 - "upload.ts"
Cohesion: 0.33
Nodes (6): @vercel/blob@^2.9.0, @vercel/blob, onChange(), sniff(), uploadImage(), UploadResult

### Community 63 - "checkout/page.tsx"
Cohesion: 0.47
Nodes (4): CheckoutPage(), metadata, getCheckoutConfig(), PaymentOption

### Community 64 - "src/auth.ts"
Cohesion: 0.21
Nodes (11): bcryptjs@^3.0.3, bcryptjs, next-auth, auth, credentials, handlers, signIn, signOut (+3 more)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `{ GET, POST }`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 391 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `cn`, `catalog.ts`, `product/[slug]/page.tsx`, `brand.ts`, `listing-pages.tsx`, `mobile-drawer.tsx`, `(site)/page.tsx`, `dependencies`, `[category]/page.tsx`, `devDependencies`, `requireAdmin`, `listings.ts`, `db.ts`, `configurator.tsx`, `admin-sidebar.tsx`, `content.ts`, `actions/orders.ts`, `cart.ts`, `(site)/layout.tsx`, `compare-bikes/page.tsx`, `shop.ts`, `login/page.tsx`, `next.config.ts`, `checkout/page.tsx`?**
  _High betweenness centrality (0.242) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `Day 2 · Wednesday` and `Security checklist (V1 gate)`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `{ GET, POST }` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.05393876848985208 - nodes in this community are weakly interconnected._
- **Why does `react` connect `cn` to `content.ts`, `actions/orders.ts`, `product/[slug]/page.tsx`, `cart.ts`, `listing-pages.tsx`, `mobile-drawer.tsx`, `(site)/page.tsx`, `next`, `forms.ts`, `dependencies`, `[category]/page.tsx`, `add-to-cart.tsx`, `(site)/layout.tsx`, `devDependencies`, `compare-bikes/page.tsx`, `login/page.tsx`, `configurator.tsx`, `admin-sidebar.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `requireAdmin()` connect `requireAdmin` to `cn`, `08 · Project Tracker`, `09 · Security, SEO & Deployment`, `upload.ts`, `admin-sidebar.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._