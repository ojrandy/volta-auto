import type { MetadataRoute } from "next";
import { blogPageCount } from "@/components/blog/blog-index";
import { getProducts } from "@/lib/catalog";
import { getCities, getContentSlugs, getPosts, getStates } from "@/lib/content";
import { getShopCards } from "@/lib/shop";
import { SHOP_CATEGORIES } from "@/lib/shop-categories";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://golfcarts.com").replace(/\/$/, "");

/** Routes that own a folder under (site)/ (docs/02). /cart/ and /checkout/ are noindex and left out. */
const LISTINGS = [
  "shop-all", "specialty-carts", "2-4-seater-golf-carts", "6-seater-golf-carts", "performance-series", "cloud-series", "vision-series",
  "beast-series", "compare-beast-carts", "compare-carts", "compare-golf-carts", "inventory-golf-carts", "new-inventory-golf-carts",
  "pre-owned-inventory-golf-carts", "golf-cart-accessories", "baskets", "batteries", "covers", "cupholders", "mounts", "seats", "tires", "windshields",
  "locations", "blog", "shop", ...SHOP_CATEGORIES.map((c) => `shop/${c.slug}`),
];

/** Every public URL, trailing slash included. Reads the same loaders as the pages, so dashboard edits and unpublishing show up. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts, contentSlugs, cities, states, blogPages] = await Promise.all([
    getProducts(), getPosts(), getContentSlugs(), getCities(), getStates(), blogPageCount(),
  ]);
  const shop = await getShopCards();
  const paths = new Set<string>(["/", ...LISTINGS.map((s) => `/${s}/`), ...contentSlugs.map((s) => `/${s}/`)]);
  for (const p of [...products, ...shop]) paths.add(`/product/${p.slug}/`);
  for (const c of cities) paths.add(`/locations/${c.slug}/`);
  for (const s of states) paths.add(`/locations/${s.slug}/`);
  for (let n = 2; n <= blogPages; n++) paths.add(`/blog/page/${n}/`);
  const dated = new Map<string, Date>(posts.map((p) => [`/${p.slug}/`, new Date(p.date)]));
  for (const path of dated.keys()) paths.add(path);
  return [...paths].map((path) => ({ url: `${SITE}${path === "/" ? "/" : path}`, lastModified: dated.get(path) }));
}
