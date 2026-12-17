# 06 · Data Model (V1)

Only what V1 needs. Order, payment proof and payment method models are in `10-orders-checkout-spec.md`; gateway payments stay in V2.

```prisma
model AdminUser {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}

model Category {
  id       String    @id @default(cuid())
  slug     String    @unique   // performance-series, baskets ...
  name     String
  kind     CategoryKind        // SERIES | ACCESSORY | SEATING | INVENTORY
  sort     Int       @default(0)
  products Product[]
}

model Product {
  id          String   @id @default(cuid())
  slug        String   @unique          // matches /product/<slug>/
  name        String
  brand       String   @default("Whisper")
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id])
  seats       Int?                       // 2-4 or 6
  fuel        String?                    // electric | gas
  condition   String   @default("New")   // New | Pre-Owned
  msrp        Int?                       // dollars
  factoryPrice Int?
  salePrice   Int?
  rebate      Int?
  cashPrice   Int?                       // "pay in full" price
  couponValue Int?                       // local store coupon, e.g. 800
  couponPrice Int?                       // price after coupon, e.g. 9699
  monthly     Int?
  priceBlock  Json?                      // verbatim live labels: ["MSRP $12,999","Factory Direct $10,499",...]
  promoLabel  String?
  promoEnds   String?                    // "12/31"
  cardLine1   String?                    // home-grid bullet, e.g. "9″ LCD Touchscreen"
  cardLine2   String?
  tagline     String?                    // full-bleed banner line
  bannerImage String?
  description String   @db.Text
  specs       Json?
  options     Json?                      // configurator, see below
  infoSheetUrl String?
  images      Json                       // [{url, alt}]
  videos      Json?                      // [url]
  rating      Float?
  reviewCount Int?
  published   Boolean  @default(true)
  updatedAt   DateTime @updatedAt
}

model Post {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  excerpt     String?
  body        String   @db.Text          // sanitized HTML from crawl
  cover       String?
  category    String?
  publishedAt DateTime
  published   Boolean  @default(true)
}

model Page {
  id        String  @id @default(cuid())
  slug      String  @unique                // about-us, financing, help ...
  title     String
  body      String  @db.Text
  seoTitle  String?
  seoDesc   String?
  published Boolean @default(true)
}

model Location {
  id      String  @id @default(cuid())
  slug    String  @unique                  // colorado/fort-smith style path
  name    String
  state   String
  city    String
  address String
  zip     String?
  phone   String?
  email   String?
  hours   Json?
  lat     Float?
  lng     Float?
  active  Boolean @default(true)
}

model Submission {
  id        String           @id @default(cuid())
  type      SubmissionType                 // CONTACT | QUOTE | FINANCE | APPOINTMENT | REGISTRATION
  name      String
  email     String
  phone     String?
  payload   Json                           // full form fields
  productId String?
  locationId String?
  status    SubmissionStatus @default(NEW) // NEW | CONTACTED | CLOSED | SPAM
  note      String?
  emailSent Boolean          @default(false)
  createdAt DateTime         @default(now())
}

model Setting {
  key   String @id                         // announcement_text, phone, notify_email ...
  value Json
}

enum CategoryKind { SERIES ACCESSORY SEATING INVENTORY }
enum SubmissionType { CONTACT QUOTE FINANCE APPOINTMENT REGISTRATION }
enum SubmissionStatus { NEW CONTACTED CLOSED SPAM }
```

## Product configurator (`Product.options` JSON)
```json
[
  { "key": "color", "label": "Color", "type": "swatch", "choices": [{ "label": "Purple", "hex": "#6a1b9a", "price": 0, "image": "/media/..." }] },
  { "key": "powertrain", "label": "Powertrain", "type": "radio", "choices": [{ "label": "Electric", "price": 0 }, { "label": "Gas - Non-Lifted Suspension", "price": 0 }] },
  { "key": "seats", "label": "Seats Options", "type": "radio", "choices": [{ "label": "Black Heated/Cooled front seat kit & Black rear seats", "price": 299, "help": "…" }] },
  { "key": "interior", "label": "Interior Upgrades", "type": "checkbox", "choices": [{ "label": "Soundbar", "price": 699 }] },
  { "key": "salesperson", "label": "Salesperson", "type": "select", "choices": [] }
]
```
Total shown = base price + sum of selected choice prices. Prices are copied from the live page; the server recomputes in V2.

## Notes
- Prices stored as whole dollars. Add cents only if V2 payments require it.
- `Product.images` and `specs` are JSON to avoid join tables nobody edits separately.
- Home content (hero text, 6 banners, rebate card, About text, video URL, FAQs, financing legal text, footer text) is stored as `Setting` JSON keys (`home`, `faqs`, `footer`) so the dashboard can edit it. No extra tables.
- A configuration chosen on a product page is saved in `Submission.payload` (selected options + computed total).
- Indexes: `Product.categoryId`, `Location.state`, `Submission.status+createdAt`.
- V2 adds: `Order`, `OrderItem`, `Payment`, `Coupon`, `Inventory`.
