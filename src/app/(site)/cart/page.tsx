import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: `Cart - ${SITE_NAME}`, alternates: { canonical: "/cart/" }, robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-10 md:px-8">
      <h1 className="mb-4 text-[32px] leading-[1.25] font-bold">Your cart</h1>
      <CartView />
    </div>
  );
}
