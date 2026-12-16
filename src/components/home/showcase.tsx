import { Pill } from "@/components/home/pill";
import { ShopCard } from "@/components/shop/shop-card";
import type { ShopCardData } from "@/lib/shop";

type Props = { id: string; title: string; text: string; href: string; cta: string; items: ShopCardData[]; tinted?: boolean };

/** One home-page product band: heading, four products and a link to the full category. */
export function Showcase({ id, title, text, href, cta, items, tinted }: Props) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className={`py-14 lg:py-20 ${tinted ? "bg-outlet-bg" : ""}`}>
      <div className="mx-auto max-w-[1280px] px-5 md:px-[38px] lg:px-0">
        <div data-reveal="" className="text-center">
          <h2 id={id} className="text-[32px] leading-[1.2] font-bold md:text-[48px]">
            {title}
          </h2>
          <p className="mt-3">{text}</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {items.map((p) => (
            <ShopCard key={p.slug} item={p} reveal />
          ))}
        </ul>
        <div data-reveal="" className="mt-10 flex justify-center">
          <Pill href={href} className="min-h-[62px] w-[259px]">
            {cta}
          </Pill>
        </div>
      </div>
    </section>
  );
}
