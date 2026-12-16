import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/catalog-types";
import type { ShopCardData } from "@/lib/shop";

export function ShopCard({ item }: { item: ShopCardData }) {
  return (
    <li className="group relative flex flex-col overflow-clip rounded-[14px] border border-faq-rule bg-paper transition-shadow hover:shadow-header focus-within:outline-2 focus-within:outline-brand-blue">
      <div className="relative aspect-[4/3] bg-outlet-bg">
        {item.image ? (
          <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-sm text-card-muted">Photo coming soon</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <p className="text-xs font-semibold tracking-wide text-brand-blue uppercase">{item.brand === "Other" ? "\u00a0" : item.brand}</p>
        <h3 className="mt-1 line-clamp-2 text-sm leading-5 font-semibold md:text-base md:leading-6">
          {/* the stretched link makes the whole card clickable with one tab stop */}
          <Link href={`/product/${item.slug}/`} className="after:absolute after:inset-0 focus:outline-none">
            {item.name}
          </Link>
        </h3>
        <p className="mt-auto pt-3 font-price text-lg font-bold md:text-xl">
          {item.price == null ? "Call for price" : money(item.price)}
          {item.was != null && <s className="ml-2 text-sm font-normal text-card-muted">{money(item.was)}</s>}
        </p>
      </div>
    </li>
  );
}
