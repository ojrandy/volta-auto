/**
 * Seeds the admin user, categories, products, content pages, posts, locations and the `home` / `announcement`
 * settings from data/*.json. Safe to run again: rows that already exist are left alone, so dashboard edits survive.
 * Set SEED_RESET=1 to overwrite products, pages, posts and locations with the crawl again.
 * Run: `npm run seed` (Node strips the types, no extra tooling).
 */
import { readFileSync } from "node:fs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { SHOP_CATEGORIES } from "../src/lib/shop-categories.ts";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import type { Prisma } from "../src/generated/prisma/client.ts";

try {
  process.loadEnvFile(".env");
} catch {
  // DATABASE_URL may come from the shell
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
const reset = process.env.SEED_RESET === "1";
const url = process.env.DATABASE_URL;
// Neon over WebSocket (443) when the network blocks port 5432.
const db = new PrismaClient({ adapter: url.includes(".neon.tech") ? new PrismaNeon({ connectionString: url }) : new PrismaPg({ connectionString: url }) });

type Json = Prisma.InputJsonValue;
type RawProduct = {
  slug: string;
  name: string;
  kind: "cart" | "accessory";
  category: string;
  categories?: { slug: string }[];
  priceBlock?: string[];
  prices?: { jsonLd?: { price?: number | null } };
  promo?: string[];
  description?: string;
  specs?: Json;
  body?: string;
  related?: string[];
  seo?: { title?: string; description?: string };
  options?: Json;
  infoSheetUrl?: string | null;
  images?: { url: string; alt?: string }[];
  videos?: Json;
  rating?: number | null;
  reviewCount?: number | null;
};
type RawHome = { cards: { slug: string; lines?: string[] }[]; banners: { slug: string; tagline: string }[] };

const read = <T>(f: string): T => JSON.parse(readFileSync(`data/${f}`, "utf8"));
/** Existing rows are only rewritten on SEED_RESET=1. */
const keep = <T>(data: T): T | Record<string, never> => (reset ? data : {});
const products = read<RawProduct[]>("products.json");
const home = read<RawHome>("home.json");

// Series come from the live home tabs; accessory categories from the live /<slug>/ pages (docs/02).
const SERIES: Record<string, string> = {
  performance: "Performance Series",
  cloud: "Cloud Series",
  vision: "Vision Series",
  beast: "Beast",
  "specialty-cart": "Specialty Carts",
};
const ACCESSORY: Record<string, string> = {
  "golf-cart-accessories": "Golf Cart Accessories",
  baskets: "Baskets",
  batteries: "Batteries",
  covers: "Covers",
  cupholders: "Cupholders",
  mounts: "Mounts",
  tires: "Tires",
  windshields: "Windshields",
};
const INVENTORY: Record<string, string> = { "inventory-new": "New inventory", "inventory-pre-owned": "Pre-owned inventory" };
// The crawl labels vision carts "golf" and leaves pro-stretch under the generic "cart" term.
const CART_SERIES: Record<string, string> = { golf: "vision", cart: "specialty-cart" };
// Known from the live copy (FAQ + card lines). Unknown stays null until the client confirms.
const SEATS: Record<string, number> = {
  w3: 4, w5: 4, w7: 4, halo: 4, ff4: 4, g4: 4, g2: 2,
  "w5-xl": 6, "w7-xl": 6, "halo-xl": 6, ff6: 6, "pro-stretch-6-seats": 6,
};

const num = (s?: string): number | null => {
  const m = s?.match(/\d[\d,]*(?:\.\d+)?/);
  return m ? Math.round(parseFloat(m[0].replace(/,/g, ""))) : null;
};

/** Reads the displayed price block of a cart page verbatim; never recomputes (docs/02). */
function parsePrices(block: string[] = []) {
  const after = (re: RegExp, n = 1) => {
    const i = block.findIndex((t) => re.test(t));
    return i < 0 ? undefined : block[i + n];
  };
  const factoryIdx = block.findIndex((t) => /^FACTORY PRICE/i.test(t));
  const monthly = block.map((t) => t.match(/=\s*\$?([\d,]+)\s*\/\s*mo/i)).find(Boolean);
  const coupon = block.map((t) => t.match(/LOCAL STORE COUPON\s*·\s*\$([\d,]+)/i)).find(Boolean);
  const offIdx = block.findIndex((t) => /^\$[\d,]+\s*OFF$/i.test(t));
  return {
    msrp: num(after(/^MSRP$/i)),
    // block shows "FACTORY PRICE · SAVE", "$300", "$11,699"
    factoryPrice: factoryIdx < 0 ? null : num(block[factoryIdx + 2]),
    monthly: monthly ? num(monthly[1]) : null,
    cashPrice: num(after(/^PAY IN FULL/i)),
    couponValue: coupon ? num(coupon[1]) : null,
    couponPrice: offIdx < 0 ? null : num(block[offIdx + 1]),
  };
}

async function main() {
  const report: string[] = [];

  // ── categories
  const catId = new Map<string, string>();
  const cats: [string, string, "SERIES" | "ACCESSORY" | "INVENTORY", number][] = [
    ...Object.entries(SERIES).map(([s, n], i) => [s, n, "SERIES", i] as [string, string, "SERIES", number]),
    ...Object.entries(ACCESSORY).map(([s, n], i) => [s, n, "ACCESSORY", i] as [string, string, "ACCESSORY", number]),
    ...Object.entries(INVENTORY).map(([s, n], i) => [s, n, "INVENTORY", i] as [string, string, "INVENTORY", number]),
  ];
  for (const [slug, name, kind, sort] of cats) {
    const c = await db.category.upsert({ where: { slug }, update: { name, kind, sort }, create: { slug, name, kind, sort } });
    catId.set(slug, c.id);
  }

  // ── home content lookups
  const card = new Map<string, RawHome["cards"][number]>();
  for (const c of home.cards) if (!card.has(c.slug)) card.set(c.slug, c);
  const banner = new Map(home.banners.map((b) => [b.slug, b] as const));

  // ── products
  let carts = 0, inventory = 0, accessories = 0;
  const priceGaps: string[] = [];
  for (const p of products) {
    const slugs = (p.categories ?? []).map((c) => c.slug);
    let kind: "cart" | "inventory" | "accessory";
    let categorySlug: string;
    if (p.kind === "cart") {
      kind = "cart";
      categorySlug = SERIES[p.category] ? p.category : (CART_SERIES[p.category] ?? "specialty-cart");
    } else if (slugs.includes("year")) {
      kind = "inventory";
      categorySlug = slugs.includes("pre-owned") ? "inventory-pre-owned" : "inventory-new";
    } else {
      kind = "accessory";
      categorySlug = slugs.find((s) => ACCESSORY[s]) ?? "golf-cart-accessories";
    }

    const prices = kind === "cart" ? parsePrices(p.priceBlock) : { msrp: null, factoryPrice: null, monthly: null, cashPrice: null, couponValue: null, couponPrice: null };
    if (kind === "cart") {
      const missing = Object.entries(prices).filter(([, v]) => v == null).map(([k]) => k);
      if (missing.length) priceGaps.push(`${p.slug}: ${missing.join(", ")}`);
    }
    // Accessories / inventory carry one price: the one JSON-LD publishes.
    const single = kind === "cart" ? null : (p.prices?.jsonLd?.price ?? null);
    const promoEnds = (p.promo ?? []).map((t) => t.match(/ENDS\s+(\d{1,2}\/\d{1,2})/i)?.[1]).find(Boolean) ?? null;
    const c = card.get(p.slug);
    const b = banner.get(p.slug);

    const data = {
      name: p.name,
      brand: /landmaster|md party/i.test(p.name) ? p.name.split(" ")[1] ?? "Whisper" : "Whisper",
      categoryId: catId.get(categorySlug)!,
      seats: kind === "cart" ? (SEATS[p.slug] ?? null) : null,
      fuel: kind === "cart" ? "electric" : null,
      condition: slugs.includes("pre-owned") ? "Pre-Owned" : "New",
      msrp: prices.msrp,
      factoryPrice: prices.factoryPrice ?? single,
      salePrice: null,
      rebate: null,
      cashPrice: prices.cashPrice,
      couponValue: prices.couponValue,
      couponPrice: prices.couponPrice,
      monthly: prices.monthly,
      priceBlock: p.priceBlock,
      promoLabel: p.promo?.[0] ?? null,
      promoEnds,
      cardLine1: c?.lines?.[0] ?? null,
      cardLine2: c?.lines?.[1] ?? null,
      tagline: b?.tagline ?? null,
      bannerImage: b ? `/media/home/banners/${b.slug}.jpg` : null,
      description: p.description ?? "",
      // `specs` carries what has no column: long body (tabs), related slugs, SEO and the crawl's category slugs (read by src/lib/catalog.ts)
      specs: { body: p.body ?? "", related: p.related ?? [], seo: p.seo ?? {}, categories: slugs } as Json,
      options: p.options,
      infoSheetUrl: p.infoSheetUrl ?? null,
      images: (p.images ?? []).map((i) => ({ url: i.url, alt: i.alt ?? "" })),
      videos: p.videos,
      rating: p.rating ?? null,
      reviewCount: p.reviewCount ?? null,
      published: true,
      oneOff: kind === "inventory",
    };
    await db.product.upsert({ where: { slug: p.slug }, update: keep(data), create: { slug: p.slug, ...data } });
    if (kind === "cart") carts++;
    else if (kind === "inventory") inventory++;
    else accessories++;
  }
  report.push(`products: ${carts} carts, ${inventory} inventory units, ${accessories} accessories`);
  report.push(priceGaps.length ? `price fields missing after parsing the displayed block:\n  ${priceGaps.join("\n  ")}` : "price fields: all carts parsed");

  // ── multi-category shop (data/shop-products.json, built by scripts/import-shop.mjs)
  type RawShop = { condition?: string; slug: string; name: string; category: string; brand: string; price: number | null; was: number | null; summary: string; body: string; featured: boolean; date: string; images: { url: string; alt: string }[] };
  const shopId = new Map<string, string>();
  for (const [sort, c] of SHOP_CATEGORIES.entries()) {
    const slug = c.slug;
    const row = await db.category.upsert({ where: { slug }, update: { name: c.name, kind: "SHOP", sort: 100 + sort }, create: { slug, name: c.name, kind: "SHOP", sort: 100 + sort } });
    shopId.set(slug, row.id);
  }
  // shop-extra.json: hand-written listings for categories the store exports do not cover (scooters, cars)
  const shopRows = [...read<RawShop[]>("shop-products.json"), ...read<RawShop[]>("shop-extra.json")].map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    condition: p.condition ?? "New",
    categoryId: shopId.get(p.category)!,
    factoryPrice: p.price,
    msrp: p.was,
    description: p.body,
    specs: { shop: { summary: p.summary, featured: p.featured, date: p.date }, categories: [p.category] },
    images: p.images,
    published: true,
    oneOff: SHOP_CATEGORIES.find((c) => c.slug === p.category)?.group === "vehicles",
  }));
  if (reset) for (const data of shopRows) await db.product.upsert({ where: { slug: data.slug }, update: data, create: data });
  else await db.product.createMany({ data: shopRows, skipDuplicates: true });
  report.push(`shop products: ${shopRows.length}`);

  // ── home links that point at a product we do not have
  const have = new Set(products.map((p) => p.slug));
  const dangling = [...card.keys()].filter((s) => !have.has(s));
  if (dangling.length) report.push(`home cards without a product record: ${dangling.join(", ")}`);

  // ── content pages (home, the 404 template and /locations/ are not editable pages)
  type RawPage = { slug: string; title: string; seoTitle?: string; seoDescription?: string; body: string };
  const pages = read<RawPage[]>("pages.json").filter((p) => !["home", "all-404-pages", "locations"].includes(p.slug));
  for (const p of pages) {
    const data = { title: p.title, body: p.body, seoTitle: p.seoTitle || null, seoDesc: p.seoDescription || null };
    await db.page.upsert({ where: { slug: p.slug }, update: keep(data), create: { slug: p.slug, ...data } });
  }
  report.push(`pages: ${pages.length}`);

  // ── posts
  type RawPost = { slug: string; title: string; excerpt?: string; body: string; cover?: string | null; category?: string | null; date: string };
  const posts = read<RawPost[]>("posts.json");
  for (const p of posts) {
    const data = { title: p.title, excerpt: p.excerpt || null, body: p.body, cover: p.cover ?? null, category: p.category ?? null, publishedAt: new Date(/Z|[+-]\d\d:\d\d$/.test(p.date) ? p.date : `${p.date}Z`) };
    await db.post.upsert({ where: { slug: p.slug }, update: keep(data), create: { slug: p.slug, ...data } });
  }
  report.push(`posts: ${posts.length}`);

  // ── locations (city stores only; state pages are generated from them)
  type RawLocation = { kind: string; slug: string; name?: string; state?: string; city?: string; address?: string; zip?: string; phone?: string; hours?: Json; lat?: number | string | null; lng?: number | string | null };
  const stores = read<RawLocation[]>("locations.json").filter((l) => l.kind === "city");
  for (const l of stores) {
    const data = {
      name: l.name ?? l.city ?? l.slug,
      state: l.state ?? "",
      city: l.city ?? "",
      address: l.address ?? "",
      zip: l.zip || null,
      phone: l.phone || null,
      hours: l.hours,
      lat: l.lat != null ? Number(l.lat) : null,
      lng: l.lng != null ? Number(l.lng) : null,
      active: true,
    };
    await db.location.upsert({ where: { slug: l.slug }, update: keep(data), create: { slug: l.slug, ...data } });
  }
  report.push(`locations: ${stores.length}`);

  // ── admin user: the env hash is the source of truth, so changing ADMIN_PASSWORD_HASH and re-seeding rotates the password
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD_HASH) {
    const email = ADMIN_EMAIL.trim().toLowerCase();
    await db.adminUser.upsert({ where: { email }, update: { passwordHash: ADMIN_PASSWORD_HASH }, create: { email, passwordHash: ADMIN_PASSWORD_HASH } });
    report.push("admin user: ready");
  } else {
    report.push("admin user: SKIPPED, set ADMIN_EMAIL and ADMIN_PASSWORD_HASH");
  }

  // ── settings
  await db.setting.upsert({ where: { key: "home" }, update: keep({ value: home as unknown as Json }), create: { key: "home", value: home as unknown as Json } });
  const announcement = { title: "December Clearance Event", offer: "Up to $1300 Off!", buttonLabel: "Get Coupon Now", href: "/coupon/" };
  await db.setting.upsert({ where: { key: "announcement" }, update: keep({ value: announcement }), create: { key: "announcement", value: announcement } });
  report.push("settings: home, announcement");

  console.log(report.join("\n"));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
