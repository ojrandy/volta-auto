# 09 · Security, SEO & Deployment

## Security checklist (V1 gate)
- ☑ Admin password stored as bcrypt hash; no plaintext anywhere — `ADMIN_PASSWORD_HASH` ($2b) only; no plaintext variable; seed upserts the hash
- ☑ `AUTH_SECRET` is random, 32+ bytes, only in env — local value 44 base64 chars; not found in `.next/static`. Generate a new one for Vercel (`openssl rand -base64 32`), never reuse the local one
- ☐ Session cookie: httpOnly, secure, sameSite=lax — httpOnly + SameSite=Lax verified on the local build; `Secure` / `__Secure-` prefix is Auth.js behaviour over https and can only be confirmed on the preview URL (open item, check in DevTools)
- ☑ Every `/admin` page and every Server Action checks the session server-side — scripted check: every admin page/route handler and all 15 exported admin actions call `requireAdmin()`; `src/proxy.ts` is only a first gate
- ☑ Zod validation on every form and action; reject unknown fields — actions read only the schema's own keys from FormData, so unknown fields never reach the data
- ☑ Honeypot field + IP rate limit on public forms (in-memory V1, Upstash V2) — contact/quote/finance/appointment/registration already had both; V1·8 added both to the product configurator submit (`submitConfiguration`), which had neither
- ☑ Login rate limit and generic error message — 8 attempts / 15 min / IP, one message for every failure
- ☑ Blog/page HTML sanitized on import and on save (allow-list tags); never render raw user input — crawler and `clean()` on render; admin page/post/product actions call `clean()` on save
- ☑ File upload: type allow-list (jpg, png, webp), size cap (5 MB), random filenames — magic-byte check, 5 MB, UUID name, admin only
- ☑ Security headers in `next.config.ts`: CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors none — plus X-Frame-Options and HSTS; verified with curl on a production build. CSP keeps `script-src 'unsafe-inline'` (a nonce would make every page dynamic under cacheComponents)
- ☑ `.env*` in `.gitignore`; no secrets in client bundles (only `NEXT_PUBLIC_*` is public) — `.env.example` is the only env file tracked; secrets grepped out of `.next/static`
- ☑ `npm audit` clean of high/critical — 0 vulnerabilities after `overrides` for `effect` (3.22.6, Prisma config) and `zod` (deduped to ours, @vercel/blob chain)
- ☑ PII (lead data) only readable in admin; not logged — no `console.*` calls in `src`; lead pages and CSV export call `requireAdmin()`

## SEO preservation
Status (V1·8): done — `trailingSlash`, `src/lib/redirects.ts` → 301s in `next.config.ts`, `src/app/sitemap.ts` (354 URLs, trailing slashes), `src/app/robots.ts`, canonicals, `metadataBase`, JSON-LD (Product, LocalBusiness, Article). Not done: BreadcrumbList (not built; no feature work in V1·8).
- Same paths and trailing slashes (`trailingSlash: true` in next config).
- `src/lib/redirects.ts` holds every old URL that changes; loaded in `next.config.ts` as 301s.
- Per-page `generateMetadata` using the old title/description from the crawl.
- `sitemap.ts` and `robots.ts`; canonical URLs.
- JSON-LD: Product, LocalBusiness (per location), Article, BreadcrumbList.
- Images: `next/image`, descriptive alt text from crawl.

## Performance budget
LCP < 2.5 s, CLS < 0.1, home JS < 150 KB gzipped. Hero image priority-loaded; below-fold images lazy.

## Deployment
Status (V1·8): NOT executed from here. No Vercel project, git remote, Neon database or Resend account exist in this environment, and `public/media/` (~700 MB) is gitignored, so a deploy now would have no images (see docs/08). Steps below are ready to run once those exist. `/api/health/` is in place.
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
