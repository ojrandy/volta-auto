# 10 · Orders & Checkout Spec (manual payment)

Approved 2026-12-16 (project owner). Built 2026-12-17 (V1). Deviations: receipts are stored in Postgres (`PaymentProof.data`, max 4 MB) and served only through the admin-checked route `/admin/orders/proof/[id]`, not in Blob storage; stock for single units is read live in the browser (`liveAvailability`); the order page link is an HMAC of the order id keyed on `AUTH_SECRET`.

This replaces the "V1 has no payments" rule for **manual** payment only: the customer pays outside the site and uploads proof. No gateway, no card fields, no card numbers stored.

## Scope

All products with a price: new carts, used units, accessories and shop listings. A product without a price keeps "Get a Quote". "Get a Quote" stays as the secondary button everywhere.

## Customer flow

1. **Add to cart** (primary button). The product photo arcs into the header cart icon, the badge bumps, a side drawer opens with **Checkout** and **Continue shopping**.
2. **Cart** (`/cart/`): kept in the browser. No account.
3. **Checkout** (`/checkout/`): name, email, phone, country, address, delivery or pickup, preferred payment method (filtered by country), accept terms.
4. **Order received** screen: order number, "we will confirm availability and delivery cost". No payment details yet.
5. **Private order page** (link sent by email): status, amount due, payment details, receipt upload.

## Order status

| Status | Set when | Unit |
|---|---|---|
| NEW | Customer places the order | Available |
| AWAITING_PAYMENT | Admin confirms stock, delivery fee, full or deposit | Reserved |
| PROOF_SUBMITTED | Customer uploads a receipt | Reserved |
| DEPOSIT_PAID | Admin approves; balance remains | Reserved |
| PAID | Admin approves; balance is zero | Sold |
| DISPATCHED → DELIVERED | Admin | Sold |
| CANCELLED | Admin | Released |

- A rejected receipt returns the order to its previous status, with a reason the customer sees. They can upload again.
- **A receipt is not proof of payment.** The approve dialog asks the admin to confirm the money arrived in the account, and records the amount received.

## Rules

- **Totals are computed on the server** from database prices, chosen options and the active coupon. Cart values from the browser are ignored except product, options and quantity.
- **Order items are snapshots** (name, options, unit price), so later price edits do not change orders.
- **One-off units** (vehicles on a used or shop listing): quantity 1. Two customers may order the same unit; only the first one the admin confirms can reserve it. The reservation is a single conditional update.
- **Made-to-order and stock items** (new configurable carts, parts, accessories): any quantity, never marked reserved or sold.
- **Deposit:** 30% of the total by default, editable per order. Balance is due before dispatch unless the admin overrides.
- **Hold:** 48 hours unpaid. The dashboard flags it; the admin releases it manually.
- **Currency:** USD everywhere.
- **Restricted countries:** admin-editable block list. The client confirms it before launch.
- **Order page link:** unguessable signed token, `noindex`, rate limited.

## Payment methods

Admin screen with on/off switch, account details and instructions, allowed countries (all or a list), sort order, and "add custom method". All methods start **off**; a method cannot be switched on without details. Details live only in the database and appear only on the order page of a confirmed order.

Seeded list:

- **Bank:** domestic transfer, SWIFT wire, SEPA, ACH, UK Faster Payments, Interac e-Transfer
- **US apps:** Zelle, Venmo, Cash App, Apple Cash, Chime
- **Wallets:** PayPal, Wise, Revolut, Payoneer, Skrill, Neteller
- **Remittance:** Western Union, MoneyGram, Remitly, WorldRemit
- **Mobile money:** MTN MoMo, Orange Money, M-Pesa, Airtel Money
- **Asia:** UPI, Alipay, WeChat Pay, GCash
- **Crypto:** Bitcoin, USDT, USDC
- **Other:** cash on pickup, cashier's check, money order, financing

Gift cards are deliberately not offered. The customer can also choose **Other** and name a method; the admin replies with details or another option.

## Data model (additions)

- `Order`: number, status, customer name/email/phone, country, address, fulfilment (DELIVERY | PICKUP), preferred method, subtotal, discount, deliveryFee, total, depositDue, amountPaid, termsVersion, termsAcceptedAt, holdUntil, note, createdAt
- `OrderItem`: orderId, productId, name, options (Json), unitPrice, quantity
- `PaymentProof`: orderId, file key, amount claimed, status (PENDING | APPROVED | REJECTED), amountReceived, rejectReason, createdAt
- `PaymentMethod`: name, group, enabled, details, countries, sort
- `Product`: add `oneOff` (bool) and `availability` (AVAILABLE | RESERVED | SOLD)

Amounts are whole dollars, as elsewhere.

## Dashboard additions

- **Orders:** list with status filter, detail (items, customer, timeline, receipts), confirm, approve/reject, dispatch, deliver, cancel
- **Payment methods:** as above
- Overview tiles: new orders, receipts waiting

Every page and action checks the session (same rule as the rest of `/admin`).

## Security

- Receipts go to **private** storage, readable only through an admin-checked route. The current image uploader is public and must not be reused for them. Check that the installed `@vercel/blob` and the project's store support private access before building.
- Receipts: JPG, PNG, WebP or PDF, checked by file bytes, 4 MB max (check the Server Action body limit), random name.
- Honeypot and rate limit on checkout and upload.
- Order saved first, email second.

## Emails

Plain templates, to customer and admin: order received, payment details ready, receipt received, approved or rejected, dispatched, delivered. Sending to customers needs a verified sender domain in Resend.

## Legal pages

Terms and refund policy are drafted for the client to approve before launch. They must cover: reservation and deposit, refunds, delivery, import duties and vehicle legality (buyer's responsibility), restricted countries.

## Build order

1. Schema and seed of payment methods
2. Add to cart, animation, drawer, cart page
3. Checkout and Orders list in the dashboard
4. Admin confirm, payment methods, private order page
5. Receipt upload and approval
6. Emails, terms and refund pages

## Before taking real money

- The client confirms they hold and can deliver every listed unit (some listings name other locations, and photo rights for dirt bikes are still open in docs/08).
- Real account details entered for each enabled method.
- Terms and refund policy approved.

## Acceptance

1. Add to cart → checkout → order appears in the dashboard with server-computed total.
2. Confirm it → one-off unit shows Reserved; customer sees payment details.
3. Upload a receipt → admin sees it; the file URL is not reachable logged out.
4. Approve a deposit, then the balance → unit shows Sold.
5. A second order for that unit cannot be confirmed.
