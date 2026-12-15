/**
 * Seeds categories, products and the `home` / `announcement` settings from data/*.json.
 * Idempotent (upsert by slug / key). Run: `npm run seed` (Node strips the types, no extra tooling).
 * Locations, posts and pages are seeded in V1·5 / V1·8.
 */
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import type { Prisma } from "../src/generated/prisma/client.ts";

try {
  process.loadEnvFile(".env");
} catch {
  // DATABASE_URL may come from the shell
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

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
    };
    await db.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
    if (kind === "cart") carts++;
    else if (kind === "inventory") inventory++;
    else accessories++;
  }
  report.push(`products: ${carts} carts, ${inventory} inventory units, ${accessories} accessories`);
  report.push(priceGaps.length ? `price fields missing after parsing the displayed block:\n  ${priceGaps.join("\n  ")}` : "price fields: all carts parsed");

  // ── home links that point at a product we do not have
  const have = new Set(products.map((p) => p.slug));
  const dangling = [...card.keys()].filter((s) => !have.has(s));
  if (dangling.length) report.push(`home cards without a product record: ${dangling.join(", ")}`);

  // ── settings
  await db.setting.upsert({ where: { key: "home" }, update: { value: home as unknown as Json }, create: { key: "home", value: home as unknown as Json } });
  const announcement = { title: "December Clearance Event", offer: "Up to $1300 Off!", buttonLabel: "Get Coupon Now", href: "/coupon/" };
  await db.setting.upsert({ where: { key: "announcement" }, update: { value: announcement }, create: { key: "announcement", value: announcement } });
  report.push("settings: home, announcement");

  console.log(report.join("\n"));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
