"use client";

import Link from "next/link";
import { cartTotal, useCart, useHydrated } from "@/lib/cart";
import { money } from "@/lib/catalog-types";
import { CartLines } from "./cart-lines";

export function CartView() {
  const lines = useCart();
  if (!useHydrated()) return <div className="h-40" />;
  if (lines.length === 0)
    return (
      <p className="py-10 text-center">
        Your cart is empty.{" "}
        <Link href="/shop/" className="font-semibold text-brand-blue underline">
          Continue shopping
        </Link>
      </p>
    );
  return (
    <>
      <CartLines lines={lines} />
      <p className="flex justify-between border-t border-ink pt-4 text-xl font-bold">
        <span>Subtotal</span>
        <span>{money(cartTotal(lines))}</span>
      </p>
      <p className="mt-1 text-sm text-label-muted">Delivery is priced after you order. You pay nothing until we confirm availability.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/checkout/" className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-pill px-8 font-bold text-paper uppercase">
          Checkout
        </Link>
        <Link href="/shop/" className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full border border-ink px-8 font-bold uppercase">
          Continue shopping
        </Link>
      </div>
    </>
  );
}
