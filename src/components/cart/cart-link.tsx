"use client";

import Link from "next/link";
import { CartIcon } from "@/components/site/cart-icon";
import { cartCount, useCart } from "@/lib/cart";

/** Header cart icon with the live item count. */
export function CartLink() {
  const count = cartCount(useCart());
  return (
    <Link href="/cart/" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className="flex h-11 w-12 items-center justify-center text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
      <span data-cart-target className="relative">
        <CartIcon className="h-[22px] w-6" />
        <span aria-hidden="true" className="absolute -top-2 -right-2.5 flex size-4 items-center justify-center rounded-full bg-footer-black text-[10px] font-bold text-paper">
          {count}
        </span>
      </span>
    </Link>
  );
}
