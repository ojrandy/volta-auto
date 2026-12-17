import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import baseJson from "../../data/shop-products.json";
import extraJson from "../../data/shop-extra.json";

/** Store exports plus the hand-written scooter and car listings. */
const itemsJson: typeof baseJson = [...baseJson, ...extraJson] as typeof baseJson;

/**
 * Multi-category shop products (category kind SHOP). The database is the source of truth; the import
 * file is the fallback when it is unreachable or empty (same pattern as src/lib/catalog.ts).
 */
export type ShopCardData = {
  slug: string;
  name: string;
  category: string;
  brand: string;
  price: number | null;
  was: number | null;
  image: string | null;
  featured: boolean;
  date: string;
};
export type ShopItem = ShopCardData & { images: { url: string; alt: string }[]; summary: string; body: string; oneOff: boolean; availability: "AVAILABLE" | "RESERVED" | "SOLD" };

type Specs = { shop?: { summary?: string; featured?: boolean; date?: string } };

const fromJson = (j: (typeof itemsJson)[number]): ShopItem => ({
  slug: j.slug,
  name: j.name,
  category: j.category,
  brand: j.brand,
  price: j.price,
  was: j.was,
  image: j.images[0]?.url ?? null,
  images: j.images,
  summary: j.summary,
  body: j.body,
  featured: j.featured,
  date: j.date,
  oneOff: j.category === "cars" || j.category === "scooters",
  availability: "AVAILABLE",
});

const card = ({ slug, name, category, brand, price, was, image, featured, date }: ShopItem): ShopCardData => ({ slug, name, category, brand, price, was, image, featured, date });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(r: any): ShopItem {
  const s = ((r.specs ?? {}) as Specs).shop ?? {};
  const images = ((r.images as { url: string; alt?: string }[]) ?? []).map((i) => ({ url: i.url, alt: i.alt || r.name }));
  const body: string = r.description ?? "";
  const price: number | null = r.factoryPrice;
  return {
    slug: r.slug,
    name: r.name,
    category: r.category.slug,
    brand: r.brand,
    price,
    was: r.msrp != null && price != null && r.msrp > price ? r.msrp : null,
    image: images[0]?.url ?? null,
    images,
    summary: s.summary || body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 320),
    body,
    featured: s.featured ?? false,
    date: s.date ?? "",
    oneOff: r.oneOff ?? false,
    availability: r.availability ?? "AVAILABLE",
  };
}

/** Card data for every published shop product. */
export async function getShopCards(): Promise<ShopCardData[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.product.findMany({
      where: { published: true, category: { kind: "SHOP" } },
      select: { slug: true, name: true, brand: true, factoryPrice: true, msrp: true, images: true, specs: true, category: { select: { slug: true } } },
    });
    if (rows.length > 0) return rows.map((r) => card(fromRow(r)));
  } catch {
    // DB not reachable: use the import file.
  }
  return itemsJson.map((j) => card(fromJson(j)));
}

export async function getShopItem(slug: string): Promise<ShopItem | null> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const row = await db.product.findUnique({ where: { slug }, include: { category: true } });
    // A row that exists wins, so unpublishing in the dashboard really hides the product.
    if (row) return row.published && row.category.kind === "SHOP" ? fromRow(row) : null;
  } catch {
    // import file fallback
  }
  const j = itemsJson.find((x) => x.slug === slug);
  return j ? fromJson(j) : null;
}

/** Every published product of the given categories, with its description. */
export async function getShopItems(categories: string[]): Promise<ShopItem[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.product.findMany({ where: { published: true, category: { kind: "SHOP", slug: { in: categories } } }, include: { category: true }, orderBy: { name: "asc" } });
    if (rows.length > 0) return rows.map(fromRow);
  } catch {
    // import file fallback
  }
  return itemsJson.filter((j) => categories.includes(j.category)).map(fromJson);
}
