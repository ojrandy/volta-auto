# 04 · Tech Stack

| Layer | Choice | Why / note |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict | Installed version differs from older docs. Read `node_modules/next/dist/docs/` before using an API. |
| Styling | Tailwind CSS v4 + CSS variables for tokens | Fast to match a pixel design; tokens live in `globals.css`. |
| Components | shadcn/ui primitives (admin) + hand-built site components | Admin speed; public site needs exact visuals, so no stock look. |
| Icons | lucide-react | Small, tree-shaken. |
| Database | PostgreSQL (Neon) | Relational data, serverless friendly. |
| ORM | Prisma | Typed schema, fast migrations, seed support. |
| Auth | Auth.js (credentials), bcrypt hashes, JWT session | Single admin to start. |
| Validation | Zod (+ react-hook-form for admin forms) | One schema for client and server. |
| Email | Resend | Simple, good deliverability. Needs SPF/DKIM on the sending domain. |
| Images | `next/image`; uploads to Vercel Blob (or Cloudinary) | Serverless disks are ephemeral. |
| Map | Leaflet + OSM tiles | No key. |
| Hosting | Vercel | Fastest path to Thursday. |
| Lint/format | ESLint (next config) | Already set up. |

## Why not
- **WordPress again:** the whole problem is a lost WordPress install. Full control matters more.
- **Separate backend/API:** the brief says no extra APIs.
- **Headless CMS (Sanity etc.):** a second system to learn and pay for; our own dashboard covers the need.
- **SQLite:** breaks on serverless hosts.

## Installed packages (V1)
next, react, react-dom, prisma, @prisma/client, zod, next-auth (v5 beta), bcryptjs, react-hook-form, @hookform/resolvers, lucide-react, clsx, tailwind-merge, class-variance-authority, resend.

## Deferred to V2
stripe or authorize.net SDK, tax provider, rate limiting store (Upstash), analytics.

## Environment variables
```
DATABASE_URL=
AUTH_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=
RESEND_API_KEY=
MAIL_FROM=
MAIL_TO=
BLOB_READ_WRITE_TOKEN=
NEXT_PUBLIC_SITE_URL=
```
Never commit `.env*`.
