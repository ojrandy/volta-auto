import { SITE_EMAIL } from "@/lib/brand";
import Link from "next/link";
import { Phone } from "lucide-react";
import { AddToCart } from "@/components/cart/add-to-cart";
import { SiteForm } from "@/components/forms/site-form";
import { ProductGallery } from "@/components/product/product-gallery";
import { ShopCard } from "@/components/shop/shop-card";
import { money } from "@/lib/catalog-types";
import { clean } from "@/lib/sanitize";
import { getShopCards, type ShopItem } from "@/lib/shop";
import { findCategory } from "@/lib/shop-categories";

/** Product page for the multi-category shop: gallery, price, enquiry form, description, related items. */
export async function ShopProduct({ item }: { item: ShopItem }) {
  const category = findCategory(item.category);
  const same = (await getShopCards()).filter((p) => p.category === item.category && p.slug !== item.slug);
  // same brand first, then the closest price
  const related = same
    .sort((a, b) => Number(b.brand === item.brand) - Number(a.brand === item.brand) || Math.abs((a.price ?? 0) - (item.price ?? 0)) - Math.abs((b.price ?? 0) - (item.price ?? 0)))
    .slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    sku: item.slug,
    ...(item.brand !== "Other" && { brand: { "@type": "Brand", name: item.brand } }),
    image: item.images.map((i) => i.url),
    description: item.summary,
    url: `/product/${item.slug}/`,
    ...(item.price != null && { offers: { "@type": "Offer", priceCurrency: "USD", price: item.price, availability: item.availability === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: `/product/${item.slug}/` } }),
  };
  const link = "hover:text-brand-blue hover:underline";

  return (
    <div className="mx-auto max-w-[1201px] px-5 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="py-6 text-sm text-label-muted">
        <Link href="/shop/" className={link}>Shop</Link>
        {category && (
          <>
            {" / "}
            <Link href={`/shop/${category.slug}/`} className={link}>{category.name}</Link>
          </>
        )}
        {" / "}
        <span aria-current="page">{item.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_480px]">
        <div className="min-w-0">
          {item.images.length > 0 ? (
            <ProductGallery images={item.images} name={item.name} />
          ) : (
            <p className="flex aspect-[4/3] items-center justify-center bg-outlet-bg text-card-muted">Photo coming soon</p>
          )}
        </div>
        <div>
          {item.brand !== "Other" && <p className="text-sm font-semibold tracking-wide text-brand-blue uppercase">{item.brand}</p>}
          <h1 className="mt-1 text-[28px] leading-[1.25] font-bold md:text-[34px]">{item.name}</h1>
          <p className="mt-4 font-price text-[36px] leading-none font-bold">
            {item.price == null ? "Call for price" : money(item.price)}
            {item.was != null && <s className="ml-3 text-xl font-normal text-card-muted">{money(item.was)}</s>}
          </p>
          {item.summary && <p className="copy mt-4 text-base leading-6 text-charcoal">{item.summary}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {item.price != null && <AddToCart slug={item.slug} name={item.name} image={item.image} price={item.price} oneOff={item.oneOff} availability={item.availability} className="flex-1" />}
            <a href="#enquire" className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full border border-ink px-8 font-bold whitespace-nowrap uppercase hover:bg-outlet-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
              Get a quote
            </a>
            <a href={`mailto:${SITE_EMAIL}`} className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full border border-ink px-6 font-bold whitespace-nowrap hover:bg-outlet-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
              <Phone aria-hidden className="size-4" />
              Email us
            </a>
          </div>
        </div>
      </div>

      {item.body && (
        <section aria-labelledby="desc-h" className="mt-14 max-w-[860px]">
          <h2 id="desc-h" className="mb-4 text-[28px] leading-[1.2] font-bold">Description</h2>
          <div className="rich [&_h2]:!text-2xl [&_h3]:!text-xl" dangerouslySetInnerHTML={{ __html: clean(item.body) }} />
        </section>
      )}

      <section id="enquire" aria-labelledby="enquire-h" className="mt-14 max-w-[860px] scroll-mt-28">
        <h2 id="enquire-h" className="text-[28px] leading-[1.2] font-bold">Ask about this item</h2>
        <SiteForm kind="quote" defaults={{ interest: item.name.slice(0, 200) }} />
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="my-16">
          <h2 id="related-h" className="mb-6 text-[28px] leading-[1.2] font-bold">Related products</h2>
          <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ShopCard key={p.slug} item={p} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
