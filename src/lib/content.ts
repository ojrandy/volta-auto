import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import locationsJson from "../../data/locations.json";
import pagesJson from "../../data/pages.json";
import postsJson from "../../data/posts.json";

/* ---------- pages ---------- */
export type ContentPage = { slug: string; title: string; seoTitle: string | null; seoDescription: string | null; body: string };

/** Slugs that are not content pages: the home page, the 404 template, and the routes that have their own file. */
const NOT_CONTENT = new Set(["home", "all-404-pages", "locations"]);

export async function getContentPage(slug: string): Promise<ContentPage | null> {
  "use cache";
  cacheTag("pages");
  cacheLife("hours");
  if (NOT_CONTENT.has(slug)) return null;
  try {
    const { db } = await import("@/lib/db");
    const r = await db.page.findUnique({ where: { slug } });
    if (r) return r.published ? { slug, title: r.title, seoTitle: r.seoTitle, seoDescription: r.seoDesc, body: r.body } : null;
  } catch {
    // DB not reachable or not seeded: crawled data
  }
  const j = pagesJson.find((p) => p.slug === slug);
  return j ? { slug, title: j.title, seoTitle: j.seoTitle ?? null, seoDescription: j.seoDescription || null, body: j.body } : null;
}

export async function getContentSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("pages");
  cacheLife("hours");
  const slugs = new Set(pagesJson.map((p) => p.slug));
  try {
    const { db } = await import("@/lib/db");
    for (const r of await db.page.findMany({ where: { published: true }, select: { slug: true } })) slugs.add(r.slug);
  } catch {
    // crawl only
  }
  return [...slugs].filter((s) => !NOT_CONTENT.has(s));
}

/* ---------- posts ---------- */
export type Post = { slug: string; title: string; excerpt: string; body: string; cover: string | null; coverAlt: string; category: string | null; date: string; seoTitle: string | null; seoDescription: string | null };

const fromJson = (): Post[] =>
  postsJson.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? "",
    body: p.body,
    cover: p.cover ?? null,
    coverAlt: p.coverAlt ?? "",
    category: p.category ?? null,
    date: p.date,
    seoTitle: p.seo?.title || null,
    seoDescription: p.seo?.description || null,
  }));

/** All published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  let posts: Post[] = [];
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
    if (rows.length === 0 && (await db.post.count()) > 0) return [];
    posts = rows.map((r) => ({ slug: r.slug, title: r.title, excerpt: r.excerpt ?? "", body: r.body, cover: r.cover, coverAlt: "", category: r.category, date: r.publishedAt.toISOString(), seoTitle: null, seoDescription: null }));
  } catch {
    // crawl
  }
  if (posts.length === 0) posts = fromJson().sort((a, b) => b.date.localeCompare(a.date));
  return posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

export const POSTS_PER_PAGE = 9;

/* ---------- locations ---------- */
export type Hours = Record<string, string>;
export type City = {
  slug: string; // arkansas/fort-smith
  stateSlug: string;
  state: string; // AR
  city: string;
  name: string;
  h1: string;
  addressLines: string[];
  address: string;
  zip: string;
  phone: string;
  phoneHref: string;
  hours: Hours;
  lat: number | null;
  lng: number | null;
  image: string | null;
  about: string;
  seoTitle: string;
  seoDescription: string;
};
export type StatePage = { slug: string; name: string; body: string; seoTitle: string; seoDescription: string; cities: { name: string; url: string }[] };

const cities = (): City[] =>
  locationsJson
    .filter((l) => l.kind === "city")
    .map((l) => ({
      slug: l.slug,
      stateSlug: l.stateSlug ?? (l.slug.includes("/") ? l.slug.split("/")[0] : ""),
      state: l.state ?? "",
      city: l.city ?? "",
      name: l.name ?? "",
      h1: l.h1 ?? `Golf Carts For Sale in ${l.city}, ${l.state}`,
      addressLines: l.addressLines ?? [],
      address: l.address ?? "",
      zip: l.zip ?? "",
      phone: l.phone ?? "",
      phoneHref: l.phoneHref ?? "",
      hours: (l.hours ?? {}) as Hours,
      lat: l.lat != null ? Number(l.lat) : null,
      lng: l.lng != null ? Number(l.lng) : null,
      image: l.image ?? null,
      about: l.about ?? "",
      seoTitle: l.seo?.title ?? "Our Locations | Electric Golf Carts For Sale | GOLFCARTS.COM",
      seoDescription: l.seo?.description ?? "",
    }));

/**
 * City stores. DB rows (admin-edited) win over the crawl for the fields the Location table has;
 * crawl-only fields (about text, image, SEO) always come from data/locations.json.
 */
export async function getCities(): Promise<City[]> {
  "use cache";
  cacheTag("locations");
  cacheLife("hours");
  const base = cities();
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.location.findMany({ where: { active: true } });
    if (rows.length > 0) {
      const bySlug = new Map(rows.map((r) => [r.slug, r]));
      const known = new Set(base.map((c) => c.slug));
      const merged = base
        .filter((c) => bySlug.has(c.slug))
        .map((c) => {
          const r = bySlug.get(c.slug)!;
          return { ...c, name: r.name, city: r.city, zip: r.zip ?? c.zip, phone: r.phone ?? c.phone, lat: r.lat ?? c.lat, lng: r.lng ?? c.lng, hours: (r.hours as Hours | null) ?? c.hours };
        });
      // Locations created in the dashboard have no crawl entry: build the page data from the row alone.
      const added = rows.filter((r) => !known.has(r.slug)).map((r): City => {
        const stateSlug = r.slug.split("/")[0];
        const phone = r.phone ?? "";
        return {
          slug: r.slug, stateSlug, state: r.state, city: r.city, name: r.name, h1: `Golf Carts For Sale in ${r.city}, ${r.state}`,
          addressLines: [r.address], address: r.address, zip: r.zip ?? "", phone, phoneHref: phone ? `tel:+1${phone.replace(/\D/g, "").replace(/^1/, "")}` : "",
          hours: (r.hours as Hours | null) ?? {}, lat: r.lat, lng: r.lng, image: null, about: "",
          seoTitle: `${r.name} | Golf Carts For Sale in ${r.city}, ${r.state} | GOLFCARTS.COM`, seoDescription: "",
        };
      });
      return [...merged, ...added];
    }
  } catch {
    // crawl
  }
  return base;
}

export async function getStates(): Promise<StatePage[]> {
  "use cache";
  cacheTag("locations");
  cacheLife("hours");
  const active = await getCities(); // reflects dashboard edits: inactive stores drop out, new ones are added
  return locationsJson
    .filter((l) => l.kind === "state")
    .map((l) => {
      const live = active.filter((c) => c.stateSlug === l.slug);
      const crawled = (l.children ?? []).map((c) => ({ name: (c as { name?: string }).name ?? "", url: c.url }));
      const kept = crawled.filter((c) => live.some((x) => `/locations/${x.slug}/` === c.url));
      const added = live.filter((x) => !crawled.some((c) => c.url === `/locations/${x.slug}/`)).map((x) => ({ name: x.city, url: `/locations/${x.slug}/` }));
      return {
        slug: l.slug,
        name: l.name ?? "",
        body: l.body ?? "",
        seoTitle: l.seo?.title ?? "",
        seoDescription: l.seo?.description ?? "",
        cities: [...kept, ...added],
      };
    });
}

export const locationsIndexSeo = () => {
  const i = locationsJson.find((l) => l.kind === "index");
  return { title: i?.seo?.title ?? "Our Locations | Electric Golf Carts For Sale | GOLFCARTS.COM", description: i?.seo?.description ?? "" };
};
