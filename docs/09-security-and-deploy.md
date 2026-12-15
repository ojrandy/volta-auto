# 09 · Security, SEO & Deployment

## Security checklist (V1 gate)
- ☐ Admin password stored as bcrypt hash; no plaintext anywhere
- ☐ `AUTH_SECRET` is random, 32+ bytes, only in env
- ☐ Session cookie: httpOnly, secure, sameSite=lax
- ☐ Every `/admin` page and every Server Action checks the session server-side
- ☐ Zod validation on every form and action; reject unknown fields
- ☐ Honeypot field + IP rate limit on public forms (in-memory V1, Upstash V2)
- ☐ Login rate limit and generic error message
- ☐ Blog/page HTML sanitized on import and on save (allow-list tags); never render raw user input
- ☐ File upload: type allow-list (jpg, png, webp), size cap (5 MB), random filenames
- ☐ Security headers in `next.config.ts`: CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors none
- ☐ `.env*` in `.gitignore`; no secrets in client bundles (only `NEXT_PUBLIC_*` is public)
- ☐ `npm audit` clean of high/critical
- ☐ PII (lead data) only readable in admin; not logged

## SEO preservation
- Same paths and trailing slashes (`trailingSlash: true` in next config).
- `src/lib/redirects.ts` holds every old URL that changes; loaded in `next.config.ts` as 301s.
- Per-page `generateMetadata` using the old title/description from the crawl.
- `sitemap.ts` and `robots.ts`; canonical URLs.
- JSON-LD: Product, LocalBusiness (per location), Article, BreadcrumbList.
- Images: `next/image`, descriptive alt text from crawl.

## Performance budget
LCP < 2.5 s, CLS < 0.1, home JS < 150 KB gzipped. Hero image priority-loaded; below-fold images lazy.

## Deployment
1. Create Neon Postgres, copy `DATABASE_URL`.
2. `npx prisma migrate deploy && npx prisma db seed`.
3. Push repo, import to Vercel, set env vars (see 04).
4. Verify domain in Resend, add SPF + DKIM + DMARC records.
5. Test: form → dashboard → email, from the preview URL.
6. Lower DNS TTL a day ahead; switch DNS at off-peak; keep the old host untouched for 48 h if it exists.
7. Smoke test: home, a product, locations, blog post, contact form, admin login.

## Backups & recovery
- Neon point-in-time restore enabled.
- `data/*.json` and `public/media/` are committed, so content can be re-seeded.
- Repo lives in a client-owned account. The lost-source problem must not repeat.

## Monitoring (minimal)
Vercel logs + a health route `/api/health` that checks DB connectivity.
