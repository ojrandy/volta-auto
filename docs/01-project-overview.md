# 01 · Project Overview

## What
Rebuild of **golfcarts.com** (Whisper Outdoor × Cart Nation), a US golf cart retailer with 90+ dealer outlets. The original WordPress/WooCommerce source is lost. We rebuild from the live site as the single source of truth.

## Why
- Source code and hosting access lost; site cannot be maintained.
- Customers must keep the same experience, content and URLs.
- Client needs a dashboard to manage content and leads.

## Deadline
**Thursday 2026-12-17** (morning to afternoon). Started Tuesday 2026-12-15.

## Scope split
| Phase | Contains | When |
|---|---|---|
| **V1** | Pixel-faithful public site, all content seeded, forms that store leads and email the team, admin dashboard (content + leads) | By Thursday |
| **V2** | Real checkout, payments, sales tax, financing, coupons, inventory, order fulfilment, SEO redirect hardening | After launch |

"Logistics later" = everything involving money movement and fulfilment is V2. V1 cart and checkout buttons route to a quote/inquiry form.

## Parity requirement
Same design, same photos, same copy, same icons, same phone numbers and (once supplied) same emails as the live site. Verified page by page using the protocol in `05-design-system.md`, against the live site in the browser. "Close enough" is a defect.

## Success criteria (V1)
1. Every public URL in `02-site-map.md` resolves with the same path and equivalent content.
2. Visual match to the live site at 390, 768 and 1440 px widths, with a ✔ line per page in the parity log (`08`).
3. A form submission lands in the dashboard and sends an email.
4. Client can edit products, posts and locations without a developer.
5. Lighthouse: Performance ≥ 90, SEO ≥ 95, Accessibility ≥ 90 on home and product pages.

## Out of scope for V1
Payments, tax calculation, customer accounts, coupons engine, inventory sync, multi-admin roles, analytics dashboards.

## Source facts (from the live-site audit, 2026-12-15)
- Platform today: WordPress + WooCommerce, theme "LC", Elementor-style builder.
- Plugins seen: Authorize.net CIM, AvaTax, Advanced Coupons, Extra Product Options (the product configurator), product carousel, Yoast-style sitemaps. Front end uses Elementor + Tailwind classes.
- Manufacturer/retailer: Whisper carts made in Tennessee; "factory-direct" (LPI, Inc. runs the stores). Footer entity: Whisper Carts, LLC.
- Contact: customer service 423-722-5789, Mon–Fri 10 AM–5 PM Eastern.
- Promo running: December Clearance Event, up to $1,300 off, ends 12/31. 60 months 0% APR.
