import type { Metadata } from "next";
import { QuoteLanding } from "@/components/forms/quote-landing";

export const metadata: Metadata = { title: "Cart - GOLFCARTS.COM", alternates: { canonical: "/cart/" }, robots: { index: false } };

export default function CartPage() {
  return <QuoteLanding heading="Ready to order? Let's get your quote." />;
}
