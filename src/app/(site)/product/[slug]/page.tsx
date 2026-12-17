import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VideoLoader } from "@/components/home/video-loader";
import { Pill } from "@/components/home/pill";
import { Configurator } from "@/components/product/configurator";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductTabs } from "@/components/product/product-tabs";
import { ShopProduct } from "@/components/shop/shop-product";
import { getProduct, getProducts } from "@/lib/catalog";
import type { CatalogProduct } from "@/lib/catalog-types";
import { getShopCards, getShopItem } from "@/lib/shop";

export async function generateStaticParams() {
  // Only the golf carts are prerendered; the ~800 shop items render on first visit and are then cached (keeps the deploy small).
  const carts = await getProducts();
  return carts.map((p) => ({ slug: p.slug }));
}

const stripHtml = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const videoId = (u: string) => {
  try {
    return new URL(u).searchParams.get("v") ?? "";
  } catch {
    return "";
  }
};

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) {
    const item = await getShopItem(slug);
    if (!item) return {};
    const description = item.summary.slice(0, 160) || undefined;
    return { title: item.name, description, alternates: { canonical: `/product/${item.slug}/` }, openGraph: { title: item.name, description, images: item.image ? [item.image] : undefined } };
  }
  return {
    title: p.seo.title,
    description: p.seo.description || undefined,
    alternates: { canonical: `/product/${p.slug}/` },
    openGraph: { title: p.seo.title, description: p.seo.description || undefined, images: p.images[0] ? [p.images[0].url] : undefined },
  };
}

function jsonLd(p: CatalogProduct) {
  const price = p.price.price ?? p.price.cash;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.slug,
    brand: { "@type": "Brand", name: "Whisper" },
    image: p.images.map((i) => i.url),
    description: stripHtml(p.shortHtml || p.tabs[0]?.html || p.seo.description).slice(0, 500),
    url: `/product/${p.slug}/`,
    ...(price != null && { offers: { "@type": "Offer", priceCurrency: "USD", price: p.price.cash ?? price, availability: p.availability === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: `/product/${p.slug}/` } }),
    ...(p.rating != null && p.reviewCount != null && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } }),
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProduct(slug), getProducts()]);
  if (!p) {
    const item = await getShopItem(slug);
    if (!item) notFound();
    return <ShopProduct item={item} />;
  }

  const related = p.related.map((s) => all.find((x) => x.slug === s)).filter((x): x is CatalogProduct => Boolean(x));
  const [first, ...moreVideos] = p.videos;
  const crumb = p.kind === "cart" ? "Carts" : p.kind === "inventory" ? "Inventory" : "Accessories";

  return (
    <div className="mx-auto max-w-[1201px] px-5 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(p)).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="py-6 text-sm text-label-muted">
        <Link href="/shop-all/">Golf Carts</Link> / {crumb} / <span aria-current="page">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_550px] lg:gap-8">
        <div className="min-w-0">
          <ProductGallery images={p.images} name={p.name} />
          {p.shortHtml && <div className="copy mt-6 text-base leading-6 [&_a]:underline [&_p]:mb-4" dangerouslySetInnerHTML={{ __html: p.shortHtml }} />}
        </div>
        <Configurator
          slug={p.slug}
          name={p.name}
          isCart={p.kind === "cart"}
          price={p.price}
          options={p.options}
          rating={p.rating}
          reviewCount={p.reviewCount}
          infoSheetUrl={p.infoSheetUrl}
          image={p.images[0]?.url ?? null}
          oneOff={p.oneOff}
          availability={p.availability}
        />
      </div>

      {first && (
        <section aria-labelledby="video-h" className="mx-auto mt-16 max-w-[1000px]">
          <h2 id="video-h" className="mb-4 text-center text-[32px] leading-[48px] font-bold">Check Out This Detailed Video</h2>
          <VideoLoader videoId={videoId(first)} title={`${p.name} detailed video`} />
          {moreVideos.length > 0 && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {moreVideos.map((v) => (
                <VideoLoader key={v} videoId={videoId(v)} title={`${p.name} video`} />
              ))}
            </div>
          )}
        </section>
      )}

      <ProductTabs tabs={p.tabs} />

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="mt-16 mb-16">
          <h2 id="related-h" className="text-center text-[50px] leading-[75px] font-bold">Related Products</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug} className="flex flex-col items-center text-center">
                <Link href={`/product/${r.slug}/`} className="block w-full bg-menu-bg">
                  {r.images[0] && <Image src={r.images[0].url} alt={r.images[0].alt || r.name} width={380} height={285} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3] w-full object-contain" />}
                </Link>
                <h3 className="mt-4 text-2xl font-semibold">{r.name}</h3>
                <Pill href={`/product/${r.slug}/`} className="mt-4 min-h-[48px]">Shop now</Pill>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
