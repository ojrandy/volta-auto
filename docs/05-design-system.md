# 05 · Design System & Parity Protocol

Goal: the public site is visually **indistinguishable** from golfcarts.com — same design, photos, copy, icons. Values below were **measured from computed styles on the live site (2026-12-15)**, not guessed. Anything marked ⚠ was eyeballed and must be measured during build.

The live site is built with Elementor + Tailwind utility classes on WordPress. We reproduce the result, not the markup.

## Parity protocol (mandatory for every UI task)
Reference browser: Claude in Chrome, tab on https://golfcarts.com (read-only: never submit forms, never place orders).

1. **Before building** a component/page: open the live page, record exact values with `getComputedStyle` (font, size, weight, line-height, colour, bg, radius, shadow, width×height, y-offset) and take screenshots.
2. **Build** using tokens below; no approximate values.
3. **After building**: open the same live page and ours side by side and compare at 3 widths.
   - Desktop 1440: use CSS zoom (`document.body.style.zoom=0.4`) on the live page to see whole sections per screenshot.
   - Mobile 390 and tablet 768: the browser window cannot be resized, so render an iframe of the page at that width: `document.body.innerHTML='<iframe src="/" style="width:390px;height:560px;border:0">'` (same-origin, works on the live site and on localhost).
4. Fix every visible difference: spacing, font weight, colour, image crop, hover state, open/close states, sticky behaviour.
5. Log the page as "parity ✔ 390/768/1440" in `08-project-tracker.md`. A page without that line is not done.

Reference assets are saved in `docs/reference/` (screenshots per page and width, `computed-styles.json`).

## Typography (measured)
| Use | Font | Size / weight / line-height |
|---|---|---|
| Body | Open Sans | 16 / 400 / 24 |
| Section H2 ("Premium Golf Carts for Every Lifestyle") | Open Sans | **60 / 700 / 90**, black, centred |
| Section subline | Open Sans | 16 / 400 / 24, centred |
| Hero line 1 ("60 MONTHS 0% APR") | Open Sans | 50 / **900** / 45, uppercase, white |
| Hero line 2 ("FOR A LIMITED TIME", "90+ STORES NATIONWIDE") | Open Sans | 26 / 900 / 45, uppercase, white |
| Nav links | Open Sans | 18 / 400, black (desktop); list item line-height 90 |
| Series tabs | **Roboto** | 16 / 600 / 16, uppercase; active #000, inactive **#929292**; vertical separators between tabs |
| Pill button text | Open Sans | 15 / 700 / 22.5, uppercase, white |
| Promo bar button text | Open Sans | 18 / 700 / 27, white |
| Product price (W5 page) | Open Sans | large bold ⚠ measure |
Fonts needed: Open Sans (400, 600, 700, 800, 900), Roboto (600).

## Colour (measured)
| Token | Value | Use |
|---|---|---|
| --ink | #000000 | text |
| --paper | #ffffff | background |
| --promo-bar | **rgb(221,193,93) = #ddc15d** | announcement bar, 57px tall desktop |
| --promo-btn | gradient `to right, #ffffff → #aa6f0a`, radius 50px, shadow `0 1px 9px #b8a568` | "Get Coupon Now" (gold with white rim, white text) |
| --pill | gradient `18.62deg, #ababab -20.65% → #000000 89.41%` | primary pill buttons |
| --charcoal | rgb(62,62,62) = #3e3e3e | "Shop All" style button |
| --brand-blue | **rgb(40,115,182) = #2873b6** | map pin, cart icon/count, links, small eyebrow labels |
| --footer-blue | **rgb(29,125,185) = #1d7db9** | financing disclaimer band |
| --footer-black | ≈ #1a1a1a ⚠ | footer |
| --tab-muted | #929292 | inactive tabs |
| --faq-row | light grey ≈ #e6e6e6 ⚠ | FAQ rows |
| --clearance-green | ≈ #1d7a4a ⚠ | "December Clearance Event · ends 12/31" label on product page |
| --coupon-gold | gold gradient ⚠ | "Secure Checkout" bar on product page |

## Components
- **Announcement bar:** full width, `#ddc15d`, 57px desktop. Text "DECEMBER CLEARANCE EVENT" (bold uppercase) + "Up to $1300 Off!" + Get Coupon Now button; dismiss ×. **Mobile: ~200px tall, text stacked, large "Up to $1300 Off!", button below.**
- **Header:** white, 88px, soft shadow. Desktop: logo (Whisper Outdoor × Cart Nation) left, nav centred, "Locate" + blue pin + cart (blue, count above) right. Mobile: hamburger left, logo, Locate, cart.
- **Pill button:** 217×62 at default, radius 50px, gradient above, 15px/700 uppercase white text, small pointing-hand icon at right, soft shadow, thin white outline. Variants: outlined-on-dark (hero "SHOP NOW", banner "HALO DETAILS" — transparent with white border).
- **Product card (home grid):** transparent card, image, name (~16px 600), two grey small lines (e.g. "9″ LCD Touchscreen / Custom Colors"), pill "W5 DETAILS". 4 columns desktop.
- **Full-bleed model banner:** edge-to-edge photo with dark overlay, centred Whisper "W" logo, model name (white, ~40px 700), tagline, outlined pill "<MODEL> DETAILS".
- **Rebate card:** dark #1a1a1a rounded card, image left, white text right, outlined pill.
- **Find-outlet band:** light grey background, eyebrow "LOCATIONS NATIONWIDE" (blue, small caps), H "Find a Golfcarts.com Outlet Near You", pill "SHARE YOUR LOCATION"; right: dark rounded card "Want to see more?" with 4 outlined buttons in a 2×2 grid.
- **FAQ:** centred 700px column, grey rows, +/− toggle, first row open by default.
- **Financing band:** blue #1d7db9, white small legal text, centred bold heading "60 Months 0% APR Financing*".
- **Footer:** black. Left: "GOLFCARTS.COM" + Made in Tennessee badge. Columns: Main Menu (Home, Financing, Locations, Sitemap), Customer Service (Contact Us, Returns and Refunds). Social icons (Facebook, TikTok). Bottom: "© 2026 Whisper Carts, LLC, All Rights Reserved | 2026 Terms of Use | Privacy Policy" + small company statement, right: "Managed by Digital Engage".

## Layout
Content container ≈ 1200px, banners full bleed. Product grid 4 / 2 / 1 columns. Verify breakpoints from the live CSS (Tailwind `lg` = 1024) while comparing.

## Accessibility baseline
AA contrast (note: white on gold promo bar needs checking, keep live colours but add visible focus), alt text on every image, keyboard-operable nav/tabs/accordion, reduced-motion respected. Where a11y and pixel parity conflict, parity wins visually and a11y is fixed with focus rings/labels/ARIA, not colour changes.

## Build rule
Tokens live in `src/app/globals.css` under `@theme`. No raw hex in components.
