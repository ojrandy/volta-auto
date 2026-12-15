import { SiteForm } from "@/components/forms/site-form";

/** /cart/ and /checkout/: V1 has no payments, so both lead to the quote form (docs/01). */
export function QuoteLanding({ heading }: { heading: string }) {
  return (
    <section className="mx-auto max-w-[1000px] px-5 py-12 md:px-8">
      <h1 className="text-[32px] leading-[1.2] font-bold md:text-[40px]">{heading}</h1>
      <p className="mt-4 text-base leading-6">
        We are happy to help you finish your order. Tell us what you are looking for and your local Golfcarts.com team will send your quote and go over delivery, financing and payment options with you.
      </p>
      <p className="mt-3 text-base leading-6">
        Prefer to talk? Call customer service at <a className="text-brand-blue underline" href="tel:423-722-5789">423-722-5789</a>, Mon–Fri 10 AM–5 PM Eastern.
      </p>
      <h2 id="quote" className="mt-10 text-2xl font-bold">Request your quote</h2>
      <SiteForm kind="quote" />
    </section>
  );
}
