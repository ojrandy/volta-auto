"use client";

import { ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { useCouponsActive } from "@/components/site/coupon-gate";
import { addLine, flyToCart, setDrawer, type CartLine } from "@/lib/cart";
import { unitPricing, type Availability } from "@/lib/order-shared";
import { liveAvailability } from "@/server/actions/orders";

export const productPhoto = () => document.querySelector('[aria-roledescription="carousel"] img');

/** Put a line in the cart, fly the photo to the header icon, then open the drawer. */
export async function addWithAnimation(line: CartLine, fallback: Element) {
  const source = productPhoto() ?? fallback;
  addLine(line);
  await flyToCart(source);
  setDrawer(true);
}

/** The page may come from the cache; ask the database for the real state once it is on screen. */
export function useLiveAvailability(slug: string, initial: Availability, oneOff: boolean): Availability {
  const [live, setLive] = useState<Availability | null>(null);
  useEffect(() => {
    if (!oneOff) return;
    let current = true;
    liveAvailability(slug).then((a) => current && a && setLive(a));
    return () => {
      current = false;
    };
  }, [slug, oneOff]);
  return live ?? initial;
}

export const unavailable = (a: Availability) => (a === "SOLD" ? "Sold" : a === "RESERVED" ? "Reserved" : null);

/** Primary button on shop listings (no options to choose). */
export function AddToCart({ slug, name, image, price, oneOff, availability: cached, className = "" }: { slug: string; name: string; image: string | null; price: number; oneOff: boolean; availability: Availability; className?: string }) {
  const [busy, setBusy] = useState(false);
  const availability = useLiveAvailability(slug, cached, oneOff);
  const couponsOn = useCouponsActive();
  const gone = unavailable(availability);
  const pricing = unitPricing({ price, cash: null, couponPrice: null, hasCoupon: false }, 0, couponsOn);
  if (!pricing) return null;

  return (
    <button
      type="button"
      disabled={Boolean(gone) || busy}
      onClick={async (e) => {
        const button = e.currentTarget;
        setBusy(true);
        await addWithAnimation({ key: slug, slug, name, image, unitPrice: pricing.unit, quantity: 1, oneOff, selection: {}, summary: [] }, button);
        setBusy(false);
      }}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-pill px-8 font-bold whitespace-nowrap text-paper uppercase shadow-[0_4px_10px_rgba(0,0,0,0.25)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue active:scale-95 disabled:opacity-60 ${className}`}
    >
      <ShoppingCart aria-hidden className="size-4" />
      {gone ?? "Add to cart"}
    </button>
  );
}
