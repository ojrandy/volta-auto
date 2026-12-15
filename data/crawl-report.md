# Crawl report

Run: 2026-12-15T14:49:47.887Z · 37s · args: --no-browser

## Counts
| Item | Count | Target |
|---|---|---|
| Cart products | 16 | ≥15 |
| Accessory products | 83 | – |
| Posts | 59 | ≥60 |
| Pages | 39 | – |
| Location entries (all kinds) | 145 | ≥140 |
|   city stores | 110 | – |
|   state pages | 34 | – |
|   index | 1 | – |
| FAQs on home | 10 | 10 |
| Home banners | 6 | 6 |
| Home grid cards | 16 | 15–16 |

Sitemap URL counts: {"page":42,"post":60,"product":100,"locations":145,"product_cat":29}

## Images
Planned 1896 · downloaded 0 (0.0 MB) · already present 1888 · failed 8

## Data gaps
- Cart products without options or gallery images: the-beast-le, pro-stretch-6-seats
- City stores missing address/phone/coordinates: none
- Cart products with no rendered price block: none

## Failures (8)
- image https://golfcarts.com/wp-content/uploads/sites/4/2025/04/ff4-product-img.jpg — all candidates failed
- image https://golfcarts.com/wp-content/uploads/sites/4/2025/04/w7-product-img.jpg — all candidates failed
- image https://golfcarts.com/wp-content/uploads/2026/05/FF6-matte-black-frot-left.png — all candidates failed
- image https://golfcarts.com/wp-content/uploads/2026/05/FF6-silver-front-left.png — all candidates failed
- image https://golfcarts.com/wp-content/uploads/2026/05/FF6-metallic-black-front-left.png — all candidates failed
- image https://golfcarts.com/wp-content/uploads/2026/05/FF6-white-front-left.png — all candidates failed
- image https://golfcarts.com/wp-content/uploads/sites/4/2022/05/golf-cart-for-sale-near-urbandale.webp — all candidates failed
- image https://golfcarts.com/wp-content/uploads/sites/4/2022/05/Beast-LE-Ultimate-Electric-Utility-Golf-Cart-Updated.jpg — all candidates failed

## Warnings (0)
none

## Notes
- GET only; one request per 300 ms; UA `content-migration-bot/1.0`; no forms submitted; /cart, /checkout, /my-account never requested (also blocked in the browser pass).
- The browser pass loads each page like a visitor, so the page's own scripts and assets fire their own requests; the crawler itself does not.
- skipped /cart/ (blocked path)
- skipped /checkout/ (blocked path)
- skipped /my-account/ (blocked path)
- product-sitemap entries that are not /product/<slug>/: /shop/
