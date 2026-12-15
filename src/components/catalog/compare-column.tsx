import Image from "next/image";
import Link from "next/link";
import { Ban, Pointer } from "lucide-react";
import type { Column } from "@/lib/listings";

const goldPill =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-promo-btn-inner px-8 text-sm font-bold text-paper uppercase shadow-promo-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

/** One cart in a comparison: photo, price, More Info, then Colors / Dimensions / Load Capacity / Core Features rows. */
export function CompareColumn({ c, swatches }: { c: Column; swatches?: { src: string; alt: string }[] }) {
  return (
    <article aria-label={c.name} className="border border-ink/20 bg-paper">
      {c.image ? <Image src={c.image} alt={c.alt || `${c.name} golf cart`} width={600} height={400} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] w-full object-contain" /> : null}
      <div className="px-4 pb-4 text-center">
        <h2 className="text-xl leading-7 font-bold">{c.name}</h2>
        {c.from && <p className="text-base font-bold">From {c.from.replace(/\.00$/, "")}</p>}
        {c.moreLabel && (
          <Link href={c.href} className={`${goldPill} mt-3`}>
            {c.moreLabel} <Pointer aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      {c.sections.map((s) => {
        const colors = s.title === "Available Colors" ? (s.colors?.length ? s.colors : swatches) : undefined;
        return (
          <section key={s.title}>
            <h3 className="flex min-h-[34px] items-center justify-center bg-compare-navy px-2 text-center text-sm font-bold text-paper">{s.title}</h3>
            {s.title === "Available Colors" ? (
              <ul className="flex flex-wrap justify-center gap-2 px-3 py-4">
                {(colors ?? []).map((k) => (
                  <li key={k.src}>
                    <Image src={k.src} alt={k.alt} width={42} height={42} className="size-[42px] rounded-full object-cover" />
                  </li>
                ))}
              </ul>
            ) : (
              <ul>
                {s.rows.map((r, i) => (
                  <li key={i} className={`flex min-h-[34px] items-center justify-center px-2 py-1 text-center text-xs ${i % 2 ? "bg-compare-row" : ""}`}>
                    {r ?? <Ban aria-label="Not included" className="size-5 text-brand-blue" />}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      {c.shopLabel && (
        <div className="py-5 text-center">
          <Link href={c.href} className={goldPill}>
            {c.shopLabel} <Pointer aria-hidden className="size-4" />
          </Link>
        </div>
      )}
    </article>
  );
}
