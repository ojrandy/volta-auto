import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SHOP_CATEGORIES } from "@/lib/shop-categories";

/** Photo tiles for every shop category. */
export function CategoryGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {SHOP_CATEGORIES.map((c) => (
        <li key={c.slug} className="reveal">
          <Link href={`/shop/${c.slug}/`} className="group relative flex h-[240px] flex-col justify-end overflow-clip rounded-[20px] bg-footer-black p-5 text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue lg:h-[300px]">
            <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />
            <span className="relative flex items-center justify-between gap-2 text-xl leading-7 font-bold">
              {c.name}
              <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="relative mt-1 text-sm leading-5 text-paper/85">{c.blurb}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
