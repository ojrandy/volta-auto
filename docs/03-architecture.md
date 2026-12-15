# 03 · Architecture

## Shape
One Next.js app. Two surfaces, one codebase, one deploy.

```
Browser ──► Next.js (App Router)
              ├─ (site)   public pages, Server Components, ISR
              ├─ /admin   dashboard, auth-gated, Server Actions
              ├─ /api/*   only: health, auth callbacks, revalidate
              └─ lib/     db, auth, mail, validation
                    │
                    ├─ Postgres (Prisma)
                    ├─ Object storage (images uploaded in admin)
                    └─ Resend (transactional email)
```

## Folder layout
```
src/
  app/
    (site)/            public routes, layout with header/footer/announcement bar
    admin/             dashboard routes + layout
    api/
  components/
    site/              header, footer, product-card, hero, faq, location-map ...
    admin/             data-table, forms, sidebar
    ui/                shadcn primitives
  lib/
    db.ts              Prisma client singleton
    auth.ts            Auth.js config
    mail.ts            Resend wrapper
    validators.ts      Zod schemas (shared by forms and server actions)
    redirects.ts       old-URL → new-URL map
  server/actions/      one file per domain (leads, products, posts, locations)
prisma/schema.prisma
scripts/               crawl.mjs, seed.ts
data/                  crawled JSON (committed)
public/media/          crawled images
docs/
```

## Key decisions
| Decision | Choice | Reason |
|---|---|---|
| Rendering | Server Components + ISR; revalidate on admin save | Fast, SEO-safe, no client data fetching |
| Mutations | Server Actions + Zod | No custom API layer to secure |
| Routing | Same paths as the old site | Preserves SEO and bookmarks |
| Dynamic routes | `[slug]` catch for posts and content pages, resolved from DB | Old blog URLs are flat |
| Client JS | Only for gallery, tabs, accordion, map, mobile nav | Keep bundle small |
| Map | Leaflet + OpenStreetMap | No API key or billing |

## Request flows
**Lead form:** client form → Zod validate → honeypot + rate limit → insert `Submission` → send email → thank-you state. DB write happens before email; email failure is recorded, never loses the lead.

**Admin edit:** session check → Server Action → Zod → DB write → `revalidatePath` for affected public routes.

## Non-goals
No microservices, no separate API server, no CMS vendor, no state library, no GraphQL.
