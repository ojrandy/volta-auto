# Graph Report - voltacrest  (2026-12-17)

## Corpus Check
- 239 files · ~813,291 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1301 nodes · 3744 edges · 65 communities (60 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c1be953`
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
- requireAdmin
- (site)/page.tsx
- lucide-react
- forms.ts
- import-shop.mjs
- dependencies
- [category]/page.tsx
- components.json
- devDependencies
- validators.ts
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
- package.json
- content.ts
- 01 · Project Overview
- actions/orders.ts
- InventoryListing
- catalog-types.ts
- CLAUDE.md — golfcarts.com rebuild (voltacrest)
- 05 · Design System & Parity Protocol
- Crawl report
- 03 · Architecture
- 07 · Dashboard Spec (V1)
- 04 · Tech Stack
- eslint.config.mjs
- admin/orders.ts
- scripts
- nav-menu.ts
- payment-methods.ts
- 06 · Data Model (V1)
- leaflet
- README.md
- AGENTS.md
- Shop import
- shop-product.tsx
- shop.ts
- 09 · Security, SEO & Deployment
- ColumnsListing
- login/page.tsx
- { GET, POST }
- locations.ts
- upload.ts
- export/route.ts
- admin/auth.ts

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
- `10 · Orders & Checkout Spec (manual payment)` --references--> `liveAvailability()`  [INFERRED]
  docs/10-orders-checkout-spec.md → src/server/actions/orders.ts
- `Decisions` --references--> `submitConfiguration()`  [INFERRED]
  docs/08-project-tracker.md → src/server/actions/configuration.ts
- `Security checklist (V1 gate)` --references--> `submitConfiguration()`  [INFERRED]
  docs/09-security-and-deploy.md → src/server/actions/configuration.ts

## Import Cycles
- None detected.

## Communities (65 total, 5 thin omitted)

### Community 0 - "cn"
Cohesion: 0.05
Nodes (116): class-variance-authority, react, fmt, LeadsPage(), STATUSES, TYPES, NewLocationPage(), LocationsPage() (+108 more)

### Community 1 - "catalog.ts"
Cohesion: 0.16
Nodes (17): Decisions, build(), Crawl, CrawlOption, fromCrawl(), fromRow(), mapOptions(), parseBodyTabs() (+9 more)

### Community 2 - "product/[slug]/page.tsx"
Cohesion: 0.27
Nodes (11): generateMetadata(), generateStaticParams(), jsonLd(), ProductPage(), stripHtml(), videoId(), Props, VideoLoader() (+3 more)

### Community 3 - "crawl.mjs"
Cohesion: 0.12
Nodes (42): args, bestImgSrc(), bgUrl(), bigOf(), browserPass(), CACHE, chain, clean() (+34 more)

### Community 4 - "listingMetadata"
Cohesion: 0.08
Nodes (33): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page() (+25 more)

### Community 5 - "brand.ts"
Cohesion: 0.12
Nodes (21): archivo, barlow, inter, metadata, openSans, roboto, FlatSlugPage(), generateMetadata() (+13 more)

### Community 6 - "listing-pages.tsx"
Cohesion: 0.16
Nodes (14): generateMetadata(), Page(), CardGrid(), CompareBuilder(), CompareColumn(), ModelsListing(), ModelsCompare(), Breadcrumb() (+6 more)

### Community 7 - "requireAdmin"
Cohesion: 0.22
Nodes (15): clean(), options, postSchema, productSchema, deletePost(), idSchema, refresh(), savePost() (+7 more)

### Community 8 - "(site)/page.tsx"
Cohesion: 0.13
Nodes (23): generateMetadata(), Home(), PARTS_PICKS, SHOWCASES, SLIDES, TabsListing(), HeroSlider(), subscribe() (+15 more)

### Community 9 - "lucide-react"
Cohesion: 0.07
Nodes (53): lucide-react, metadata, NEW_LINKS, PanelLayout(), Announcement(), SiteLayout(), auth, Badges (+45 more)

### Community 10 - "forms.ts"
Cohesion: 0.17
Nodes (17): ACTIONS, SubmissionForm(), Field, FormKey, FORMS, person, zip, idle (+9 more)

### Community 11 - "import-shop.mjs"
Cohesion: 0.08
Nodes (19): RFC-4180, ALLOWED, BRANDS, cleanHtml(), counts, files, jobs, notes (+11 more)

### Community 12 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, bcryptjs@^3.0.3, class-variance-authority@^0.7.1, clsx@^2.1.1, @hookform/resolvers@^7.0.20, lucide-react@^1.92.0, next@16.5.1, next-auth@^5.0.0-beta.32 (+17 more)

### Community 13 - "[category]/page.tsx"
Cohesion: 0.16
Nodes (15): ALL, CategoryPage(), generateMetadata(), lookup(), one(), Query, Results(), SORT (+7 more)

### Community 14 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 15 - "devDependencies"
Cohesion: 0.08
Nodes (23): devDependencies, playwright-core@^1.66.0, prisma@^7.10.1, sanitize-html@^2.18.2, sharp@^0.35.6, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/leaflet@^1.9.23 (+15 more)

### Community 16 - "validators.ts"
Cohesion: 0.06
Nodes (23): appointmentSchema, checkbox, ConfigurationInput, contactSchema, email, financeSchema, honeypot, hoursLines (+15 more)

### Community 17 - "seed.ts"
Cohesion: 0.12
Nodes (18): @prisma/adapter-pg@^7.10.1, ACCESSORY, CART_SERIES, db, home, INVENTORY, Json, keep() (+10 more)

### Community 18 - "faq-list.tsx"
Cohesion: 0.38
Nodes (5): radix-ui, FaqList(), FaqAccordion(), Props, Faq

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
Cohesion: 0.22
Nodes (6): GET(), credentials, handlers, globalForPrisma, hits, limited()

### Community 25 - "configuration.ts"
Cohesion: 0.16
Nodes (20): optionsTotal(), visibleGroups(), COUPON_END, couponsActive(), configurationSchema, coordsSchema, zipSchema, findStoreByCoords() (+12 more)

### Community 26 - "02 · Site Map & Content Inventory"
Cohesion: 0.13
Nodes (14): 02 · Site Map & Content Inventory, Accessories, Blog, Cart products (/product/<slug>/), Commerce pages (V1 = stub, V2 = real), Contact facts (read from live pages), Content capture method, Content pages (+6 more)

### Community 27 - "configurator.tsx"
Cohesion: 0.13
Nodes (30): ConfirmDelete(), AddToCart(), addWithAnimation(), productPhoto(), unavailable(), useLiveAvailability(), Configurator(), ConfirmDialog() (+22 more)

### Community 28 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, effect, zod

### Community 29 - "rebrand.mjs"
Cohesion: 0.17
Nodes (9): noPhones(), NUM, PHONE, PHONE_RULES, rebrand(), RULES, SKIP_KEYS, TEL (+1 more)

### Community 30 - "10 · Orders & Checkout Spec (manual payment)"
Cohesion: 0.13
Nodes (14): 10 · Orders & Checkout Spec (manual payment), Acceptance, Before taking real money, Build order, Customer flow, Dashboard additions, Data model (additions), Emails (+6 more)

### Community 31 - "package.json"
Cohesion: 0.12
Nodes (15): chart.js@^4.6.3, react-dom@19.3.1, react-hook-form@^7.93.0, cheerio@^1.2.0, @types/node@^20, @types/react-dom@^19, name, private (+7 more)

### Community 32 - "content.ts"
Cohesion: 0.05
Nodes (51): csp, nextConfig, securityHeaders, next, BlogPage(), metadata, BlogPageN(), generateStaticParams() (+43 more)

### Community 33 - "01 · Project Overview"
Cohesion: 0.20
Nodes (9): 01 · Project Overview, Deadline, Out of scope for V1, Parity requirement, Scope split, Source facts (from the live-site audit, 2026-12-15), Success criteria (V1), What (+1 more)

### Community 34 - "actions/orders.ts"
Cohesion: 0.16
Nodes (21): dateFmt, metadata, OrderPage(), OrderView(), ProofForm(), COUNTRY_CODES, countryName(), names (+13 more)

### Community 35 - "InventoryListing"
Cohesion: 0.27
Nodes (7): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), InventoryListing()

### Community 36 - "catalog-types.ts"
Cohesion: 0.10
Nodes (40): CartPage(), metadata, CheckoutPage(), metadata, GROUPS, metadata, Page(), CartDrawer() (+32 more)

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

### Community 44 - "admin/orders.ts"
Cohesion: 0.13
Nodes (23): zod, blockedSchema, cartLineSchema, checkbox, checkoutSchema, confirmOrderSchema, countryList, dollars (+15 more)

### Community 45 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, seed, start

### Community 46 - "nav-menu.ts"
Cohesion: 0.46
Nodes (6): category(), column(), getNav(), top(), findCategory(), SHOP_PICKS

### Community 47 - "payment-methods.ts"
Cohesion: 0.40
Nodes (14): FormState, updateLead(), saveOrderNote(), savePage(), addPaymentMethod(), expire(), saveBlockedCountries(), savePaymentMethod() (+6 more)

### Community 48 - "06 · Data Model (V1)"
Cohesion: 0.50
Nodes (3): 06 · Data Model (V1), Notes, Product configurator (`Product.options` JSON)

### Community 49 - "leaflet"
Cohesion: 0.50
Nodes (3): leaflet@^1.9.4, leaflet, LocationsMap()

### Community 50 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 53 - "shop-product.tsx"
Cohesion: 0.29
Nodes (7): Props, ProductGallery(), ShopCard(), ShopProduct(), Img, ShopCardData, ShopItem

### Community 54 - "shop.ts"
Cohesion: 0.42
Nodes (7): card(), fromJson(), fromRow(), getShopCards(), getShopItem(), getShopItems(), Specs

### Community 55 - "09 · Security, SEO & Deployment"
Cohesion: 0.25
Nodes (7): 09 · Security, SEO & Deployment, Backups & recovery, Deployment, Monitoring (minimal), Performance budget, Security checklist (V1 gate), SEO preservation

### Community 56 - "ColumnsListing"
Cohesion: 0.19
Nodes (10): generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page(), generateMetadata(), Page() (+2 more)

### Community 57 - "login/page.tsx"
Cohesion: 0.32
Nodes (5): three@^0.187.0, three, LoginPage(), metadata, Speedometer()

### Community 61 - "locations.ts"
Cohesion: 0.39
Nodes (7): locationSchema, deleteLocation(), idSchema, refresh(), saveLocation(), setLocationActive(), isUnique()

### Community 62 - "upload.ts"
Cohesion: 0.33
Nodes (6): @vercel/blob@^2.9.0, @vercel/blob, onChange(), sniff(), uploadImage(), UploadResult

### Community 63 - "export/route.ts"
Cohesion: 0.43
Nodes (4): cell(), GET(), leadFilters(), leadFilterSchema

### Community 64 - "admin/auth.ts"
Cohesion: 0.47
Nodes (5): signIn, signOut, loginSchema, login(), logout()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `{ GET, POST }`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 389 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `content.ts` to `cn`, `catalog.ts`, `product/[slug]/page.tsx`, `brand.ts`, `listing-pages.tsx`, `requireAdmin`, `(site)/page.tsx`, `lucide-react`, `dependencies`, `[category]/page.tsx`, `listings.ts`, `db.ts`, `configurator.tsx`, `package.json`, `actions/orders.ts`, `catalog-types.ts`, `admin/orders.ts`, `payment-methods.ts`, `shop-product.tsx`, `shop.ts`, `login/page.tsx`, `locations.ts`?**
  _High betweenness centrality (0.210) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `Day 2 · Wednesday` and `Security checklist (V1 gate)`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `{ GET, POST }` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.054213966288269695 - nodes in this community are weakly interconnected._
- **Why does `react` connect `cn` to `content.ts`, `actions/orders.ts`, `product/[slug]/page.tsx`, `catalog-types.ts`, `brand.ts`, `listing-pages.tsx`, `(site)/page.tsx`, `lucide-react`, `forms.ts`, `dependencies`, `[category]/page.tsx`, `shop-product.tsx`, `login/page.tsx`, `configurator.tsx`, `package.json`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `crawl.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12173913043478261 - nodes in this community are weakly interconnected._
- **Why does `liveAvailability()` connect `configurator.tsx` to `db.ts`, `actions/orders.ts`, `10 · Orders & Checkout Spec (manual payment)`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._