# 02 · Site Map & Content Inventory

Source: live-site crawl, 2026-12-15. Sitemaps: 42 pages, 60 posts, 145 locations, 100 products (carts + accessories).
**Rule:** keep every URL path identical (trailing slash included). Anything dropped gets a 301.

## Global chrome
- Announcement bar (gold): "December Clearance Event · Up to $1300 Off! · Get Coupon Now", dismissible.
- Header: logo (Whisper Outdoor × Cart Nation) · Shop Golf Carts ▾ · Compare Golf Carts · Golf Cart Accessories ▾ · Financing · About Us · Blog · Contact Us · Locate (pin) · Cart icon.
- Footer: see 05. Links: Home, Financing, Locations, Sitemap · Contact Us, Returns and Refunds · Facebook (facebook.com/golfcartscom), TikTok (@golfcartsdotcom) · Terms of Use, Privacy Policy · Wells Fargo page via the "*" in the financing band.

## Shop menu
| Label | Path |
|---|---|
| Shop All | /shop-all/ |
| 2–4 Seater | /2-4-seater-golf-carts/ |
| 6 Seater | /6-seater-golf-carts/ |
| Performance (Most Popular) | /performance-series/ |
| Cloud (Most Features) | /cloud-series/ |
| Vision (Golfing) | /vision-series/ |
| Beast (Hunting) | /compare-beast-carts/ (also /beast-series/) |
| Specialty Carts | /specialty-carts/ |
| New inventory | /inventory-golf-carts/ and /new-inventory-golf-carts/ |
| Pre-owned inventory | /pre-owned-inventory-golf-carts/ |
| Compare | /compare-carts/ and /compare-golf-carts/ |

## Accessories
/golf-cart-accessories/ · /baskets/ · /batteries/ · /covers/ · /cupholders/ · /mounts/ · /tires/ · /windshields/ · /seats/

## Cart products (/product/<slug>/)
w3, w5, w5-xl, w7, w7-xl, halo, halo-xl, g2, g4, ff4, ff6, beast, the-beast-4x4, security-cart, utility-cart.
Accessory products are the remaining ~85 of the 100 product URLs.

## Content pages
/ · /about-us/ · /financing/ · /wells-fargo/ · /contact-us/ · /help/ · /returns-and-refunds/ · /terms-of-use/ · /privacy-policy/ · /termsandprivacy/ · /request-appointment/ · /product-registration/ · /buy-a-golf-cart/ · /coupon/ · /coupon-form/ · /thank-you-for-entering/ · /grand-opening/ · /nextdoor/ · /sitemap/

## Commerce pages (V1 = stub, V2 = real)
/cart/ · /checkout/ · /my-account/

## Blog
/blog/ plus 60 posts at /<post-slug>/ (flat slugs, e.g. /how-to-winterize-and-store-your-golf-cart/). Taxonomies: category, tag.

## Locations
/locations/ (map + search by zip, state or city + "use my location") · /locations/<state>/ · /locations/<state>/<city>/ · 145 entries.

## Home page sections (verified top to bottom, 2026-12-15)
1. **Hero** full-bleed photo: "60 MONTHS 0% APR / FOR A LIMITED TIME / 90+ STORES NATIONWIDE" + outlined pill **SHOP NOW**.
2. **"Premium Golf Carts for Every Lifestyle"** + "We have electric and gas models available. Shop our lineup below." · 4 pills: BUILD YOUR OWN, NEW INVENTORY, PRE-OWNED/USED, COMPARE ALL · tabs: ALL CARTS, PERFORMANCE SERIES, CLOUD SERIES, VISION SERIES, BEAST, SPECIALTY CARTS · **15-card grid** in this order: W3, W5, W7, W5 XL, W7 XL, Halo, Halo XL, G2, G4, FF4, FF6, The Beast, The Beast, The Beast 4×4, Security Cart, Utility Cart. Each card = image, name, 2 bullet lines, "<NAME> DETAILS" pill. (The live page repeats "The Beast" twice — copy as-is, then confirm with client.)
3. **Rebate + About row:** dark card "GET AN EXCLUSIVE OFFER WHEN YOU BUY A CART TODAY. / Download Your Instant Rebate! / [GET YOUR $1300 INSTANT REBATE]" · right column "ABOUT GOLFCARTS.COM" with Made in Tennessee badge, paragraph, [LEARN MORE ABOUT US].
4. **Video block:** "Check out our latest WHISPER Carts video, as featured on MotorHead Garage on MotorTrend TV!" + YouTube embed (lazy, click-to-load).
5. **Six full-bleed model banners:** HALO "Ride In Style" · W3 "The life of leisure welcomes you." · W5 "Go farther. Live bigger." · W7 "Sleek, stylish, high-performance W7 Cart!" · FF4 "Ride In Style With 4 Forward Facing Seats" · FF6 "Build For Comfort With 6 Forward Facing Seats" (six banners). Each has a "<MODEL> DETAILS" pill.
6. **Outlet finder band:** eyebrow "LOCATIONS NATIONWIDE", "Find a Golfcarts.com Outlet Near You", "We have whisper locations across the United States and payment plans to fit your budget.", "Your Local Factory Direct Outlet", pill SHARE YOUR LOCATION · right dark card "Want to see more?" → View all locations, Payment Plans, Compare Carts, Contact Us.
7. **FAQs** (10 questions, accordion, first open): What golf carts does Golfcarts.com sell? · Are Whisper golf carts made in the USA? · What does factory-direct mean and why are Golfcarts.com prices lower? · How much do golf carts cost on Golfcarts.com? · Does Golfcarts.com offer financing on golf carts? · Can I see golf carts in person before buying? · Are golf carts from Golfcarts.com street legal? · Are all Golfcarts.com golf carts electric? · How does Whisper compare to Club Car, EZGO, or Icon golf carts? · Does Golfcarts.com sell pre-owned or used golf carts? Answers are captured verbatim by the crawler (the DOM has them collapsed).
8. **Blue financing band** "60 Months 0% APR Financing*" + Wells Fargo legal paragraph (APR 28.99%, "accurate as of May 2025", phone 1-800-431-5921).
9. **Footer** (see 05).

Also on the live site: pop-ups/promos "Save up to $1300 during our December Clearance Event" and "Inventory Reduction Sale" (find trigger and behaviour during parity check; ⚠ not yet located visually).

## Product page anatomy (/product/w5/ verified) — it is a configurator
Left: breadcrumb "Golf Carts / Carts / W5" · gallery (large slider, arrows, ~40 thumbnails strip) · YouTube videos ("Whisper W5 | Whisper Drive Walkthrough") · description, testimonial, "Check Out This Detailed Video" blocks · Related Products (W7 XL, Halo, G2…).
Right (sticky column):
1. Name **W5**, stars 4.9 · 127 reviews
2. Green label "DECEMBER CLEARANCE EVENT · ENDS 12/31"
3. MSRP (struck) · "FACTORY PRICE · SAVE $300" · big price **$11,699** · "= $195/mo · 0% for 60 months*"
4. "PAY IN FULL · SAVE $1,200 MORE" **$10,499**
5. "LOCAL STORE COUPON · $800 VALUE · EXPIRES 12/31" · "Nearest factory store: find your nearest store (Change)" · ZIP input + FIND + "Use my location" · "$800 OFF → $9,699 your final price" **or** "FREE OWNER'S PACKAGE (see what's included)"
6. Black button "GET MY LOCAL COUPON — $800 VALUE" · grey button "FINANCE NOW / In-House Financing · 100% Approval Rate" · legal fine print
7. Gold "Secure Checkout" bar with card logos · pill "DOWNLOAD INFO SHEET"
8. **Options:** colour swatches · Powertrain (Electric / Gas – Non-Lifted Suspension) · Seats Options (Standard Black $0, Black Heated/Cooled $299, Brown $99, Brown Heated/Cooled $399) · Interior Upgrades (Soundbar $699, Cooling Fans $199, Interior Roof Light $99, Wireless Phone Charger $99, Cell Phone Holder $29.99 …) · hitches ($129 / $199) · **Salesperson** dropdown · qty · ADD TO CART · "Contact a retailer" · FIND A RETAILER
Prices shown (MSRP $11,999 / $12,999 etc.) vary by block — the crawler records every price label verbatim; do not recompute.
Behaviour to reproduce: selecting options updates the displayed total; coupon/ZIP widgets; add-to-cart. V1: options and totals work client-side; ADD TO CART and GET MY LOCAL COUPON send the selected configuration to the quote form (stored as a Submission).

## Forms found
Contact (name first/last, email, phone, message, general inquiry) · finance application · appointment request · product registration · coupon / local-store coupon · store search (ZIP, state, city). Built with Gravity-Forms-style fields; V1 reproduces fields and labels from the live DOM.

## Contact facts (read from live pages)
- Customer service **423-722-5789**, Mon–Fri 10 AM–5 PM Eastern.
- Financing / Wells Fargo line **1-800-431-5921**.
- Company in footer: **Whisper Carts, LLC**. Credit: "Managed by Digital Engage" (links to digitalengage.net) — confirm with client whether it stays.
- No email addresses are printed on the public pages checked (contact, about, financing, returns). Form notification emails are configured server-side in the old WordPress and are **not visible** — see 08 open questions.

## Content capture method
Crawler script `scripts/crawl.mjs` (V1 day 1) writes `data/*.json` (pages, products, posts, locations) and downloads images to `public/media/`. Seed script loads JSON into the DB.
