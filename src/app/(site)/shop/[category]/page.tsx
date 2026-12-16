import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteForm } from "@/components/forms/site-form";
import { PageHero } from "@/components/shop/page-hero";
import { ShopCard } from "@/components/shop/shop-card";
import { ShopSearch } from "@/components/shop/shop-search";
import { getShopCards, type ShopCardData } from "@/lib/shop";
import { findCategory, SHOP_CATEGORIES } from "@/lib/shop-categories";

const PAGE_SIZE = 24;
const ALL = { slug: "all", name: "All Products", blurb: "Search everything we sell.", hero: "/images/shop/shop-hero.jpg" };
const lookup = (slug: string) => (slug === ALL.slug ? ALL : findCategory(slug));

type Query = { q?: string | string[]; sort?: string | string[]; brand?: string | string[]; page?: string | string[] };

export function generateStaticParams() {
  return [...SHOP_CATEGORIES, ALL].map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const c = lookup((await params).category);
  return c ? { title: `${c.name} for sale`, description: c.blurb, alternates: { canonical: `/shop/${c.slug}/` } } : {};
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "");

const SORT: Record<string, (a: ShopCardData, b: ShopCardData) => number> = {
  // unknown prices go last in both directions
  "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
  name: (a, b) => a.name.localeCompare(b.name),
  "": (a, b) => Number(b.featured) - Number(a.featured) || Number(Boolean(b.image)) - Number(Boolean(a.image)) || b.date.localeCompare(a.date),
};

async function Results({ slug, searchParams }: { slug: string; searchParams: Promise<Query> }) {
  const [sp, cards] = await Promise.all([searchParams, getShopCards()]);
  const q = one(sp.q), brand = one(sp.brand), sort = Object.hasOwn(SORT, one(sp.sort)) ? one(sp.sort) : "";
  const inCategory = slug === ALL.slug ? cards : cards.filter((p) => p.category === slug);
  const brands = [...new Set(inCategory.map((p) => p.brand))].filter((b) => b !== "Other").sort();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = inCategory.filter((p) => (!brand || p.brand === brand) && words.every((w) => p.name.toLowerCase().includes(w))).sort(SORT[sort]);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(one(sp.page))) || 1));

  if (inCategory.length === 0) {
    return (
      <div className="mx-auto max-w-[800px]">
        <h2 className="text-[28px] leading-[1.2] font-bold">{slug === "cars" ? "Find your next car with us" : "New stock is on the way"}</h2>
        <p className="mt-3 text-base leading-6">Tell us the make, model, year and budget you have in mind and our team will get back to you with options.</p>
        <SiteForm kind="quote" />
      </div>
    );
  }

  const href = (n: number) => {
    const qs = new URLSearchParams(Object.entries({ q, brand, sort, page: n > 1 ? String(n) : "" }).filter(([, v]) => v)).toString();
    return `/shop/${slug}/${qs ? `?${qs}` : ""}`;
  };
  const pagerLink = "inline-flex min-h-11 items-center rounded-full border border-option-border px-6 font-bold hover:bg-outlet-bg focus-visible:outline-2 focus-visible:outline-brand-blue";

  return (
    <>
      <ShopSearch action={`/shop/${slug}/`} q={q} sort={sort} brand={brand} brands={brands} />
      <p className="mt-5 mb-4 text-sm text-label-muted" aria-live="polite">
        {found.length} {found.length === 1 ? "item" : "items"}
      </p>
      {found.length === 0 ? (
        <p className="py-10 text-center">
          Nothing matches that search. <Link href={`/shop/${slug}/`} className="text-brand-blue underline">Clear the filters</Link>
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => (
            <ShopCard key={p.slug} item={p} />
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm">
          {page > 1 && <Link href={href(page - 1)} className={pagerLink}>Previous</Link>}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && <Link href={href(page + 1)} className={pagerLink}>Next</Link>}
        </nav>
      )}
    </>
  );
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const c = lookup(category);
  if (!c) notFound();
  const chip = "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand-blue";

  return (
    <>
      <PageHero image={c.hero} title={c.name} text={c.blurb} />
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-[38px] lg:px-0">
        <nav aria-label="Categories" className="mb-6 overflow-x-auto pb-2">
          <ul className="flex gap-2 lg:flex-wrap lg:justify-center">
            {[ALL, ...SHOP_CATEGORIES].map((x) => (
              <li key={x.slug} className="flex shrink-0">
                <Link href={`/shop/${x.slug}/`} aria-current={x.slug === c.slug ? "page" : undefined} className={`${chip} ${x.slug === c.slug ? "border-ink bg-ink text-paper" : "border-option-border hover:bg-outlet-bg"}`}>
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Suspense fallback={<p className="py-20 text-center text-label-muted">Loading products…</p>}>
          <Results slug={c.slug} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
