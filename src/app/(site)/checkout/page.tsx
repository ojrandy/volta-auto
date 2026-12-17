import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { getCheckoutConfig } from "@/server/payment-options";

export const metadata: Metadata = { title: `Checkout - ${SITE_NAME}`, alternates: { canonical: "/checkout/" }, robots: { index: false } };

export default async function CheckoutPage() {
  const config = await getCheckoutConfig();
  return (
    <div className="mx-auto max-w-[1201px] px-5 py-10 md:px-8">
      <h1 className="mb-6 text-[32px] leading-[1.25] font-bold">Checkout</h1>
      <CheckoutForm {...config} />
    </div>
  );
}
