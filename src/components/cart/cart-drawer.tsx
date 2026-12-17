"use client";

import Link from "next/link";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cartTotal, setDrawer, useCart, useDrawerOpen } from "@/lib/cart";
import { money } from "@/lib/catalog-types";
import { CartLines } from "./cart-lines";

const pill = "inline-flex min-h-[48px] items-center justify-center rounded-full px-6 font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

/** Slides in after "Add to cart": check out or keep shopping. */
export function CartDrawer() {
  const open = useDrawerOpen();
  const lines = useCart();
  const close = () => setDrawer(false);
  return (
    <Sheet open={open} onOpenChange={setDrawer}>
      <SheetContent className="w-[92vw] gap-0 bg-paper text-ink data-[side=right]:sm:max-w-md">
        <div className="border-b border-option-border/60 p-5">
          <SheetTitle className="text-xl font-bold text-ink">Your cart</SheetTitle>
          <SheetDescription className="sr-only">Items in your cart</SheetDescription>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? <p className="py-10 text-center text-label-muted">Your cart is empty.</p> : <CartLines lines={lines} onNavigate={close} />}
        </div>
        <div className="grid gap-3 border-t border-option-border/60 p-5">
          <p className="flex justify-between text-base font-bold">
            <span>Subtotal</span>
            <span>{money(cartTotal(lines))}</span>
          </p>
          <p className="-mt-2 text-xs text-label-muted">Delivery is priced after you order.</p>
          {lines.length > 0 && (
            <Link href="/checkout/" onClick={close} className={`${pill} bg-pill text-paper`}>
              Checkout
            </Link>
          )}
          <button type="button" onClick={close} className={`${pill} border border-ink`}>
            Continue shopping
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
