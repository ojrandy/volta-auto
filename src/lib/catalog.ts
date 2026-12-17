import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import productsJson from "../../data/products.json";
import type { BodyTab, CatalogProduct, Choice, OptionGroup, PriceInfo } from "./catalog-types";

/**
 * Catalog source. The database is the source of truth; if it is unreachable or empty the crawled
 * data/products.json is mapped into the same shape (same fallback as src/lib/home.ts).
 *
 * Both sources are adapted to `Raw` (the crawl's own shape) and built by one function, so the seed
 * (prisma/seed.ts) only has to keep the raw crawl fields: priceBlock, options, description, images, videos,
 * and in `specs`: { body, related, seo, categories } (see seed).
 */

type Crawl = (typeof productsJson)[number];

/** What both the crawl JSON and a seeded DB row can supply. */
type Raw = {
  slug: string;
  name: string;
  kind: CatalogProduct["kind"];
  categories: string[];
  condition: CatalogProduct["condition"];
  priceBlock: string[];
  singlePrice: number | null;
  /** Price columns edited in the dashboard; a non-null value wins over the number parsed from `priceBlock`. */
  priceOverride?: Partial<Pick<PriceInfo, "msrp" | "price" | "monthly" | "cash" | "couponValue" | "couponPrice">>;
  images: { url: string; alt: string }[];
  videos: string[];
  rating: number | null;
  reviewCount: number | null;
  options: CrawlOption[];
  infoSheetUrl: string | null;
  related: string[];
  description: string;
  body: string;
  seo: { title?: string; description?: string };
  published: boolean;
  oneOff?: boolean;
  availability?: CatalogProduct["availability"];
};

const toInt = (s: string | undefined | null): number | null => {
  if (!s) return null;
  const m = s.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return m ? Math.round(Number(m[0])) : null;
};

/** Parses the rendered price block text captured by the crawler. Values are copied, never recomputed. */
function parsePrice(pb: string[]): PriceInfo {
  const at = (re: RegExp) => pb.findIndex((s) => re.test(s));
  const after = (re: RegExp, n = 1) => {
    const i = at(re);
    return i < 0 ? undefined : pb[i + n];
  };
  const msrp = toInt(after(/^MSRP:?$/i));
  const factoryIdx = at(/^FACTORY PRICE/i);
  let save: number | null = null;
  let price: number | null = null;
  if (factoryIdx >= 0) {
    const a = pb[factoryIdx + 1];
    const b = pb[factoryIdx + 2];
    // "FACTORY PRICE · SAVE" / "$300" / "$11,699"   or (blank save) / "15,299"
    if (b && /^\$?[\d,]+$/.test(b) && /^\$?[\d,]+$/.test(a)) {
      save = toInt(a);
      price = toInt(b);
    } else {
      price = toInt(a);
    }
  }
  const monthly = toInt(pb.find((s) => /=\s*\$\d+\/mo/.test(s))?.match(/\$(\d+)\/mo/)?.[1]);
  const payIdx = at(/^PAY IN FULL/i);
  const payInFullSave = payIdx >= 0 ? toInt(pb[payIdx].match(/\$([\d,]+)/)?.[1]) : null;
  const cash = payIdx >= 0 ? toInt(pb[payIdx + 1]) : null;
  const couponLine = pb.find((s) => /^LOCAL STORE COUPON/i.test(s));
  const couponValue = toInt(couponLine?.match(/\$([\d,]+)/)?.[1]);
  const offIdx = at(/^\$[\d,]+ OFF$/);
  const couponPrice = offIdx >= 0 ? toInt(pb[offIdx + 1]) : null;
  const promo = pb.find((s) => /EVENT/i.test(s));
  const legal = pb.find((s) => /APR for/i.test(s) && s.length > 80) ?? null;
  return {
    msrp,
    save,
    price,
    monthly,
    payInFullSave,
    cash,
    couponValue,
    couponPrice,
    promoLabel: promo ? promo.split("·")[0].trim() : null,
    promoEnds: promo?.match(/ENDS\s+([\d/]+)/i)?.[1] ?? null,
    legal,
    hasCoupon: Boolean(couponLine),
  };
}

/** Pre-owned / clearance inventory: "Sale Price:", "Cash Clearance:" and MSRP print as "$" + number pairs. */
function parseInventoryPrice(pb: string[]): PriceInfo {
  const num = (label: RegExp) => {
    const i = pb.findIndex((s) => label.test(s));
    if (i < 0) return null;
    for (const s of pb.slice(i + 1, i + 4)) {
      const n = toInt(s);
      if (n && n > 100) return n;
    }
    return null;
  };
  const msrp = num(/^MSRP/i);
  const cash = num(/^Cash Clearance/i);
  const sale = num(/^Sale Price/i);
  return {
    msrp,
    save: null,
    price: sale ?? cash,
    monthly: null,
    payInFullSave: null,
    cash,
    couponValue: null,
    couponPrice: null,
    promoLabel: null,
    promoEnds: null,
    legal: null,
    hasCoupon: false,
  };
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type CrawlOption = Crawl["options"][number];

function mapOptions(raw: CrawlOption[]): OptionGroup[] {
  const groups: OptionGroup[] = raw.map((o) => ({
    key: slugify(o.label),
    label: o.label.replace(/:$/, ""),
    type: o.swatches ? "swatch" : o.type === "text" ? "select" : o.type === "checkbox" ? "checkbox" : "radio",
    required: Boolean(o.required),
    choices: o.choices.map(
      (c): Choice => ({
        label: c.label.replace(/\s+/g, " ").trim(),
        price: c.priceDelta ?? 0,
        swatch: c.swatchImage ?? null,
        preview: c.previewImage ?? null,
      }),
    ),
  }));
  const power = groups.find((g) => g.key === "powertrain");
  const susp = groups.find((g) => g.key === "suspension");
  for (const g of groups) {
    if (power && susp && power.choices.some((c) => c.label === "Electric") && (g.key === "suspension" || g.key === "lithium-battery-upgrade")) {
      g.showWhen = { group: power.key, match: "eq:Electric" };
    } else if (power && /^Gas Powertrain /.test(g.label)) {
      g.showWhen = { group: power.key, match: "starts:Gas" };
    } else if (susp && /^Lifted Suspension /.test(g.label)) {
      g.showWhen = { group: susp.key, match: "eq:Lifted Suspension" };
    } else if (susp && /^Non-Lifted Suspension /.test(g.label)) {
      g.showWhen = { group: susp.key, match: "eq:Non-Lifted Suspension" };
    }
  }
  return groups;
}

/**
 * The crawled cart body is "tab names (one per line)" then each section as `Title\n\n<html>`.
 * Returns the tabs in order; bodies without that shape become a single "Description" tab.
 */
export function parseBodyTabs(body: string): BodyTab[] {
  const text = body.replace(/\r/g, "");
  const m = text.match(/\n((?:[A-Za-z][^\n<]{1,40}\n){2,})\n/);
  if (!m) return text.trim() ? [{ title: "Description", html: text.trim() }] : [];
  const names = m[1].trim().split("\n").map((s) => s.trim());
  const rest = text.slice((m.index ?? 0) + m[0].length);
  const tabs: BodyTab[] = [];
  const marks = names
    .map((n) => ({ n, i: rest.search(new RegExp(`(^|\\n)${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\n`)) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i);
  for (let k = 0; k < marks.length; k++) {
    const start = rest.indexOf("\n", marks[k].i + (rest[marks[k].i] === "\n" ? 1 : 0)) + 1;
    const end = k + 1 < marks.length ? marks[k + 1].i : rest.length;
    const html = rest.slice(start, end).trim();
    if (html) tabs.push({ title: marks[k].n, html });
  }
  return tabs;
}

function build(r: Raw): CatalogProduct {
  const kind = r.kind;
  const single = kind === "cart" ? null : r.singlePrice;
  const parsed = kind === "cart" ? parsePrice(r.priceBlock) : parseInventoryPrice(r.priceBlock);
  const base = { ...parsed };
  for (const [k, v] of Object.entries(r.priceOverride ?? {})) if (v != null) (base as Record<string, unknown>)[k] = v;
  return {
    slug: r.slug,
    name: r.name,
    kind,
    condition: r.condition,
    categories: r.categories,
    seats: null,
    price: kind === "cart" ? base : { ...base, price: single || base.price },
    images: r.images,
    videos: r.videos,
    rating: r.rating,
    reviewCount: r.reviewCount,
    options: mapOptions(r.options),
    infoSheetUrl: r.infoSheetUrl,
    related: r.related,
    shortHtml: kind === "cart" ? "" : r.description,
    tabs: parseBodyTabs(r.body),
    seo: { title: r.seo.title || r.name, description: r.seo.description ?? "" },
    facts: [],
    published: r.published,
    oneOff: r.oneOff ?? false,
    availability: r.availability ?? "AVAILABLE",
  };
}

function fromCrawl(c: Crawl): CatalogProduct {
  const cats = c.categories.map((x) => x.slug);
  const inventory = c.kind === "accessory" && cats.includes("year");
  return build({
    slug: c.slug,
    name: c.name,
    kind: c.kind === "cart" ? "cart" : inventory ? "inventory" : "accessory",
    categories: cats,
    condition: inventory ? (cats.includes("pre-owned") ? "Pre-Owned" : "New") : c.kind === "cart" ? "New" : null,
    priceBlock: c.priceBlock as string[],
    singlePrice: (c.prices as { jsonLd?: { price?: number | null } }).jsonLd?.price ?? null,
    images: (c.images as { url: string; alt: string }[]).map((i) => ({ url: i.url, alt: i.alt })),
    videos: c.videos as string[],
    rating: c.rating ?? null,
    reviewCount: c.reviewCount ?? null,
    options: c.options as CrawlOption[],
    infoSheetUrl: c.infoSheetUrl ?? null,
    related: c.related as string[],
    description: c.description ?? "",
    body: c.body ?? "",
    seo: c.seo ?? {},
    published: true,
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(r: any): CatalogProduct {
  const s = (r.specs ?? {}) as { body?: string; related?: string[]; seo?: { title?: string; description?: string }; categories?: string[] };
  const ck: string | undefined = r.category?.kind;
  const kind: CatalogProduct["kind"] = ck === "INVENTORY" ? "inventory" : ck === "SERIES" ? "cart" : "accessory";
  return build({
    slug: r.slug,
    name: r.name,
    kind,
    categories: s.categories ?? [r.category?.slug].filter(Boolean),
    condition: kind === "inventory" ? (r.condition === "Pre-Owned" ? "Pre-Owned" : "New") : kind === "cart" ? "New" : null,
    priceBlock: (r.priceBlock as string[]) ?? [],
    singlePrice: r.factoryPrice ?? null,
    priceOverride: { msrp: r.msrp, price: r.factoryPrice, monthly: r.monthly, cash: r.cashPrice, couponValue: r.couponValue, couponPrice: r.couponPrice },
    images: ((r.images as { url: string; alt?: string }[]) ?? []).map((i) => ({ url: i.url, alt: i.alt ?? "" })),
    videos: (r.videos as string[]) ?? [],
    rating: r.rating,
    reviewCount: r.reviewCount,
    options: (r.options as CrawlOption[]) ?? [],
    infoSheetUrl: r.infoSheetUrl,
    related: s.related ?? [],
    description: r.description ?? "",
    body: s.body ?? "",
    seo: s.seo ?? {},
    published: r.published,
    oneOff: r.oneOff,
    availability: r.availability,
  });
}

/** Published products, DB first, crawl fallback. Cached and revalidated hourly; tag "products" for the dashboard. */
export async function getProducts(): Promise<CatalogProduct[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.product.findMany({ where: { published: true, category: { kind: { not: "SHOP" } } }, include: { category: true }, orderBy: { name: "asc" } });
    if (rows.length > 0) return rows.map(fromRow);
  } catch {
    // DB not reachable or empty: use the crawled catalog.
  }
  return productsJson.map(fromCrawl);
}

export async function getProduct(slug: string): Promise<CatalogProduct | undefined> {
  return (await getProducts()).find((p) => p.slug === slug && p.published);
}
