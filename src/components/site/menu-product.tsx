import Image from "next/image";
import { money } from "@/lib/catalog-types";
import type { MenuProduct } from "@/lib/site-nav";

/** Product inside a menu: a photo card, or a thumbnail row when `row` is set. The caller supplies the link. */
export function MenuProductItem({ item, row }: { item: MenuProduct; row?: boolean }) {
  return (
    <>
      <span className={`relative block shrink-0 overflow-clip rounded-[10px] bg-outlet-bg ${row ? "size-14" : "aspect-[4/3] w-full"}`}>
        <Image src={item.image} alt="" fill sizes={row ? "56px" : "260px"} className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
      </span>
      <span className={`block min-w-0 ${row ? "" : "mt-2"}`}>
        <span className="line-clamp-2 text-[13px] leading-[18px] font-semibold text-nav-ink group-hover:text-brand-blue">{item.name}</span>
        <span className="mt-0.5 block font-price text-sm leading-5 font-bold text-nav-ink">{item.price == null ? "Call for price" : money(item.price)}</span>
      </span>
    </>
  );
}
