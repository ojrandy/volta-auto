import { ProductCard } from "@/components/home/product-card";
import type { Card } from "@/lib/listings";

export function CardGrid({ cards }: { cards: Card[] }) {
  return (
    <ul className="mx-auto mt-10 grid max-w-[256px] grid-cols-1 gap-y-[22px] px-0 md:max-w-[1100px] md:grid-cols-4 md:gap-y-[35px] lg:gap-y-[41px] md:w-[min(80vw,1100px)]">
      {cards.map((c, i) => (
        <ProductCard key={`${c.slug}-${i}`} name={c.name} href={c.href} lines={c.lines} image={c.image} alt={c.alt} cta={c.cta} />
      ))}
    </ul>
  );
}
