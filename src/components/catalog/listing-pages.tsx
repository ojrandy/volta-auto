import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pointer } from "lucide-react";
import { CardGrid } from "@/components/catalog/card-grid";
import { CompareBuilder } from "@/components/catalog/compare-builder";
import { CompareColumn } from "@/components/catalog/compare-column";
import { FaqList } from "@/components/catalog/faq-list";
import { ModelsCompare } from "@/components/catalog/models-compare";
import { Breadcrumb, PageTitle } from "@/components/catalog/page-heading";
import { Pill } from "@/components/home/pill";
import { SeriesTabs } from "@/components/home/series-tabs";
import { ProductCard } from "@/components/home/product-card";
import { getProducts } from "@/lib/catalog";
import { money } from "@/lib/catalog-types";
import { getHome, getTabs } from "@/lib/home";
import { getAccessoryPage, getCardsPage, getColumnsPage, getModelsPage, getPage, type Card, type Column } from "@/lib/listings";

const wrap = "mx-auto max-w-[1280px] px-5 md:px-8";

export async function listingMetadata(slug: string, fallbackTitle: string): Promise<Metadata> {
  const page = await getPage(slug);
  return {
    title: page?.seoTitle || `${fallbackTitle} | ${SITE_NAME}`,
    description: page?.seoDescription || undefined,
    alternates: { canonical: `/${slug}/` },
  };
}

/** Color swatches per cart, taken from the product's colour option (the crawled compare pages have empty colour rows). */
async function swatchesBySlug() {
  const m = new Map<string, { src: string; alt: string }[]>();
  for (const p of await getProducts()) {
    const g = p.options.find((o) => o.type === "swatch");
    if (g) m.set(p.slug, g.choices.filter((c) => c.swatch).map((c) => ({ src: c.swatch as string, alt: c.label })));
  }
  return m;
}

/** /shop-all/ and /specialty-carts/: same pills + tab grid as the home lineup. */
export async function TabsListing({ title, trail, onlyTab }: { title: string; trail: string; onlyTab?: string }) {
  const [home, tabs] = await Promise.all([getHome(), getTabs()]);
  const shown = onlyTab ? tabs.filter((t) => t.tab.toLowerCase() === onlyTab.toLowerCase()) : tabs;
  return (
    <>
      <Breadcrumb trail={[{ label: trail }]} />
      <PageTitle>{title}</PageTitle>
      {!onlyTab && (
        <ul className={`${wrap} mt-[52px] flex flex-col items-center gap-5 lg:flex-row lg:justify-center`}>
          {home.pills.filter((p) => !/compare/i.test(p.text)).map((p) => (
            <li key={p.text} className="w-full max-w-[318px] md:max-w-[221px]">
              <Pill href={p.href} className="w-full uppercase lg:min-h-[66px]">{p.text}</Pill>
            </li>
          ))}
        </ul>
      )}
      {onlyTab ? (
        <CardGrid cards={shown[0].cards.map((c) => ({ ...c, lines: c.lines.filter((l) => l.trim().length > 1) }))} />
      ) : (
        <div className="pb-16">
          <SeriesTabs
            tabs={shown.map((t) => ({
              label: t.tab,
              content: (
                <ul className="relative mx-auto grid max-w-[256px] grid-cols-1 gap-y-[22px] md:w-[min(80vw,1100px)] md:max-w-[1100px] md:grid-cols-4 md:gap-y-[35px] lg:-left-[7px] lg:gap-y-[41px]">
                  {t.cards.map((c, i) => (
                    <ProductCard key={`${c.slug}-${i}`} {...c} />
                  ))}
                </ul>
              ),
            }))}
          />
        </div>
      )}
    </>
  );
}

/** 2-4 seater, 6 seater, vision, beast series: card grid parsed from the stored page. */
export async function CardsListing({ slug, trail }: { slug: string; trail: string }) {
  const data = await getCardsPage(slug);
  if (!data) notFound();
  const cards: Card[] = data.cards.filter((c) => c.slug);
  return (
    <>
      <Breadcrumb trail={[{ label: trail }]} />
      <PageTitle>{data.h1}</PageTitle>
      {data.intro && <div className={`copy copy-center ${wrap} mt-6 max-w-[1000px] text-center [&_p]:mb-4`} dangerouslySetInnerHTML={{ __html: data.intro }} />}
      <CardGrid cards={cards} />
      <div className="h-12" />
      <FaqList faqs={data.faqs} />
    </>
  );
}

/** Performance, cloud, compare-beast-carts, compare-golf-carts. */
export async function ColumnsListing({ slug, trail, format, picker }: { slug: string; trail: string; format: "A" | "B"; picker?: boolean }) {
  const [data, sw] = await Promise.all([getColumnsPage(slug, format), swatchesBySlug()]);
  if (!data) notFound();
  const seen = new Set<string>();
  const cols: Column[] = data.columns.filter((c) => (seen.has(c.name) ? false : (seen.add(c.name), true)));
  const render = (c: Column) => <CompareColumn key={c.name} c={c} swatches={sw.get(c.slug)} />;
  return (
    <>
      <Breadcrumb trail={[{ label: trail }]} />
      <PageTitle>{data.h1}</PageTitle>
      {data.intro && <div className={`copy copy-center ${wrap} mt-6 max-w-[1000px] text-center [&_p]:mb-4`} dangerouslySetInnerHTML={{ __html: data.intro }} />}
      <div className="mx-auto mt-8 max-w-[1440px]">
        {picker ? (
          <CompareBuilder
            names={cols.map((c) => c.name)}
            defaults={["W3", "W5", "W7"].filter((n) => seen.has(n)).concat(cols.map((c) => c.name)).slice(0, 3)}
            columns={Object.fromEntries(cols.map((c) => [c.name, render(c)]))}
          />
        ) : (
          <div className={`grid items-start gap-4 px-5 md:grid-cols-3 md:px-4 ${cols.length === 1 ? "md:grid-cols-1 md:max-w-[480px] md:mx-auto" : ""}`}>{cols.map(render)}</div>
        )}
      </div>
      <FaqList faqs={data.faqs} />
    </>
  );
}

export async function ModelsListing({ slug, trail }: { slug: string; trail: string }) {
  const data = await getModelsPage(slug);
  if (!data) notFound();
  return (
    <>
      <Breadcrumb trail={[{ label: trail }]} />
      <PageTitle>{data.h1}</PageTitle>
      <p className={`copy copy-center ${wrap} mx-auto mt-6 mb-10 max-w-[800px] text-center`}>{data.intro}</p>
      <ModelsCompare models={data.models} />
      <FaqList faqs={data.faqs} />
    </>
  );
}

/** Accessory hub and category pages. Pages without a stored body (tires) are built from the products. */
export async function AccessoryListing({ slug, trail }: { slug: string; trail: string }) {
  const [stored, products] = await Promise.all([getAccessoryPage(slug), getProducts()]);
  // /tires/ has no stored page in the crawl: build it from the tire products.
  const data = stored ?? (products.some((p) => p.categories.includes(slug)) ? { page: null, h1: `Golf Cart ${trail}`, heroImage: null, intro: "", heading: "", items: [], others: [], otherHeading: "", rest: "" } : null);
  if (!data) notFound();
  const isHub = slug === "golf-cart-accessories";
  const items = isHub
    ? []
    : data.items.length
      ? data.items
      : products.filter((p) => p.categories.includes(slug)).map((p) => ({ href: `/product/${p.slug}/`, image: p.images[0]?.url ?? "", alt: p.images[0]?.alt ?? p.name, name: p.name, text: "" }));
  const priceFor = (href: string) => products.find((p) => `/product/${p.slug}/` === href)?.price.price;
  return (
    <>
      <Breadcrumb trail={[{ label: "Accessories", href: "/golf-cart-accessories/" }, ...(isHub ? [] : [{ label: trail }])]} />
      <div className={`${wrap} grid items-center gap-8 md:grid-cols-2`}>
        {data.heroImage && <Image src={data.heroImage} alt="" width={594} height={568} priority className="mx-auto h-auto w-full max-w-[594px]" />}
        <div>
          <h1 className="text-[40px] leading-[1.15] font-extrabold md:text-[48px]">{data.h1}</h1>
          <div className="copy mt-4 [&_a]:underline [&_p]:mb-4" dangerouslySetInnerHTML={{ __html: data.intro }} />
          <Pill href="/locations/" className="mt-2">Find Golf Cart Products Near You</Pill>
        </div>
      </div>
      {items.length > 0 && (
        <section className={`${wrap} mt-12`}>
          {data.heading && <h2 className="mb-8 text-center text-[32px] leading-[44px] font-bold">{data.heading}</h2>}
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => {
              const price = priceFor(it.href);
              return (
                <li key={it.href} className="flex flex-col items-center text-center">
                  <Link href={it.href} className="block w-full bg-menu-bg">
                    {it.image && <Image src={it.image} alt={it.alt || it.name} width={400} height={300} className="aspect-[4/3] w-full object-contain" />}
                  </Link>
                  <h2 className="mt-4 text-xl font-semibold"><Link href={it.href}>{it.name}</Link></h2>
                  {(it.text || price) && <p className="mt-1 max-w-[320px] text-base">{it.text || money(price)}</p>}
                  <Pill href={it.href} className="mt-4 min-h-[48px]">Shop now</Pill>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {data.others.length > 0 && (
        <section className={`${wrap} mt-16`}>
          <h2 className="mb-8 text-center text-[32px] leading-[44px] font-bold">{data.otherHeading || "Shop by Category"}</h2>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {data.others.map((o) => (
              <li key={o.title} className="text-center">
                {o.image && <Image src={o.image} alt="" width={300} height={200} className="mx-auto h-[160px] w-auto object-contain" />}
                <h3 className="mt-3 text-xl font-semibold">{o.title}</h3>
                <Link href={o.href.endsWith("/") ? o.href : `${o.href}/`} className="mt-1 inline-block text-base underline">{o.text}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.rest && <div className={`copy ${wrap} mt-12 mb-16 [&_p]:mb-4 [&_a]:underline`} dangerouslySetInnerHTML={{ __html: data.rest }} />}
    </>
  );
}

/** New / pre-owned / all inventory from published inventory products. */
export async function InventoryListing({ title, trail, condition }: { title: string; trail: string; condition?: "New" | "Pre-Owned" }) {
  const items = (await getProducts()).filter((p) => p.kind === "inventory" && (!condition || p.condition === condition));
  return (
    <>
      <Breadcrumb trail={[{ label: trail }]} />
      <PageTitle>{title}</PageTitle>
      <ul className={`${wrap} mt-10 mb-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3`}>
        {items.map((p) => {
          const year = p.name.match(/^(\d{4})/)?.[1];
          return (
            <li key={p.slug} className="flex flex-col border border-ink/15 p-4">
              <Link href={`/product/${p.slug}/`} className="block bg-menu-bg">
                {p.images[0] && <Image src={p.images[0].url} alt={p.images[0].alt || p.name} width={400} height={300} className="aspect-[4/3] w-full object-contain" />}
              </Link>
              <h2 className="mt-4 text-xl font-bold">{p.name}</h2>
              <p className="mt-1 font-price text-2xl font-semibold">{money(p.price.price)}</p>
              {p.price.msrp != null && <p className="font-price text-sm text-label-muted">MSRP {money(p.price.msrp)}</p>}
              <p className="mt-2 text-sm">
                {year && <>Year: {year}<br /></>}
                {p.condition && <>Condition: {p.condition}</>}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Link href={`/product/${p.slug}/`} className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-pill px-5 text-sm font-bold text-paper uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
                  Details <Pointer aria-hidden className="size-4" />
                </Link>
                <Link href="/financing/" className="inline-flex min-h-[40px] items-center rounded-full border border-ink px-5 text-sm font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
                  Finance now
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      {items.length === 0 && <p className={`${wrap} mb-16 text-center`}>No inventory is listed right now.</p>}
    </>
  );
}
