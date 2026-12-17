# 07 · Dashboard Spec (V1)

Route base: `/admin`. Single admin user. Plain, fast, boring.

## Screens
| Screen | Path | Features |
|---|---|---|
| Login | /admin/login | Email + password, generic error message, rate limited |
| Overview | /admin | 4 count tiles (New leads, Products, Posts, Locations) + latest 5 leads |
| Leads | /admin/leads | Table, filter by type/status, search, detail drawer, change status, add note, CSV export |
| Products | /admin/products | Table, search, publish toggle, create/edit form, multi-image upload, price fields |
| Posts | /admin/posts | Table, create/edit with simple rich-text or markdown, cover image, publish toggle |
| Pages | /admin/pages | Edit body + SEO title/description for content pages |
| Locations | /admin/locations | Table, create/edit, active toggle, lat/lng |
| Product options | inside product edit | Add/edit option groups and choices with price deltas (the configurator), colour swatches, reorder |
| Home content | /admin/home | Hero text and image, 6 model banners, rebate card, About text, video URL, FAQ list (add/edit/reorder) |
| Settings | /admin/settings | Announcement bar text + link + on/off, phones (423-722-5789, 1-800-431-5921), hours, notification email, footer/legal text, social links |

## Rules
- Every route and every Server Action checks the session. Middleware alone is not enough.
- Every write validates with Zod and ends with `revalidatePath` for the public pages it affects.
- Deleting is soft where possible (published=false / active=false). Hard delete asks for confirmation.
- Lead emails: sent on submission to `MAIL_TO`; dashboard shows an "email failed" badge if it did not send.
- No roles, no audit log. Charts (Chart.js) and one decorative three.js speedometer were added on request (2026-12-16); layout follows the WordPress admin.

## Lead status flow
NEW → CONTACTED → CLOSED. SPAM hides from the default view.

## Acceptance
1. Log in with the seeded admin.
2. Submit the contact form on the public site → appears in Leads within a second and an email arrives.
3. Edit a product price → the public product page shows the new price after save.
4. Unpublish a post → its URL returns 404.
5. Logged-out user hitting any /admin path is redirected to login; Server Actions reject without a session.

## V2 additions
Orders list, payment status, refunds, coupons, inventory counts, multi-user roles.
