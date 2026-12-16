import type { Metadata } from "next";
import { CategoryGrid } from "@/components/shop/category-grid";
import { PageHero } from "@/components/shop/page-hero";
import { ShopCard } from "@/components/shop/shop-card";
import { ShopSearch } from "@/components/shop/shop-search";
import { getShopCards } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop All – Golf Carts, E-Bikes, Banshees, ATVs, Cars and Parts",
  description: "Shop golf carts, electric bikes, Banshees, ATVs, dirt bikes, car parts and more in one place.",
  alternates: { canonical: "/shop/" },
};

export default async function ShopPage() {
  // Featured vehicles with a photo, one from each category in turn so the row is mixed.
  const all = (await getShopCards()).filter((p) => p.featured && p.image && p.price != null && !p.category.endsWith("parts"));
  const groups = [...Map.groupBy(all, (p) => p.category).values()];
  const featured = Array.from({ length: 8 }, (_, i) => groups.map((g) => g[i]).filter(Boolean)).flat().slice(0, 8);

  return (
    <>
      <PageHero image="/images/shop/shop-hero.jpg" title="Shop Everything" text="Golf carts, electric bikes, Banshees, ATVs, dirt bikes, cars and parts." />
      <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-[38px] lg:px-0">
        <ShopSearch action="/shop/all/" />
        <h2 className="mt-12 mb-6 text-[28px] leading-[1.2] font-bold md:text-[36px]">Categories</h2>
        <CategoryGrid />
        {featured.length > 0 && (
          <>
            <h2 className="mt-16 mb-6 text-[28px] leading-[1.2] font-bold md:text-[36px]">Featured</h2>
            <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
              {featured.map((p) => (
                <ShopCard key={p.slug} item={p} />
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
