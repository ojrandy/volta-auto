import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SHOP_CATEGORIES } from "@/lib/shop-categories";

/**
 * Photo tiles for every shop category, laid out as a bento grid with no gaps.
 * 12 tiles = 1 large (2x2) + 1 wide (2x1) + 10 small (1x1) = 16 cells = 4 columns x 4 rows.
 * Below lg it is 2 columns: large and wide span the full width, the ten small tiles pair up.
 * The 12th tile is a "Shop all" link, so no category data changes.
 */
const LARGE = 0; // Golf Carts, the flagship category
const WIDE = 5; // Mini Bikes & Go-Karts, the longest name

const tile = "group relative flex flex-col justify-end overflow-clip rounded-[20px] bg-footer-black p-5 text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

export function CategoryGrid() {
  return (
    <ul className="grid auto-rows-[200px] grid-flow-dense grid-cols-2 gap-4 md:auto-rows-[220px] lg:grid-cols-4">
      {SHOP_CATEGORIES.map((c, i) => {
        const large = i === LARGE;
        const span = large ? "col-span-2 row-span-2" : i === WIDE ? "col-span-2" : "";
        return (
          <li key={c.slug} className={`reveal ${span}`}>
            <Link href={`/shop/${c.slug}/`} className={`${tile} h-full`}>
              <Image
                src={c.image}
                alt=""
                fill
                sizes={large || i === WIDE ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />
              <span className={`relative flex items-center justify-between gap-2 font-bold ${large ? "text-2xl leading-8 lg:text-[32px] lg:leading-10" : "text-base leading-6 sm:text-xl sm:leading-7"}`}>
                <span className="truncate">{c.name}</span>
                <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
              <span className={`relative mt-1 line-clamp-2 text-paper/85 ${large ? "text-base leading-6" : "text-sm leading-5"}`}>{c.blurb}</span>
            </Link>
          </li>
        );
      })}
      <li className="reveal">
        <Link href="/shop/" className={`${tile} h-full justify-between bg-brand-blue`}>
          <span className="relative text-sm leading-5 font-semibold tracking-[0.15em] uppercase">Browse</span>
          <span className="relative flex items-center justify-between gap-2 text-base leading-6 font-bold sm:text-xl sm:leading-7">
            Shop all
            <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </li>
    </ul>
  );
}
