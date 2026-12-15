import type { Metadata } from "next";
import { QuoteLanding } from "@/components/forms/quote-landing";

export const metadata: Metadata = { title: "Checkout - GOLFCARTS.COM", alternates: { canonical: "/checkout/" }, robots: { index: false } };

export default function CheckoutPage() {
  return <QuoteLanding heading="Ready to order? Let's get your quote." />;
}
