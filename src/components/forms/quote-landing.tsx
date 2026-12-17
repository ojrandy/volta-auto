import { SITE_EMAIL, SITE_NAME } from "@/lib/brand";
import { SiteForm } from "@/components/forms/site-form";
import { CouponOnly } from "@/components/site/coupon-gate";

/** /cart/ and /checkout/: V1 has no payments, so both lead to the quote form (docs/01). */
export function QuoteLanding({ heading }: { heading: string }) {
  return (
    <section className="mx-auto max-w-[1000px] px-5 py-12 md:px-8">
      <h1 className="text-[32px] leading-[1.2] font-bold md:text-[40px]">{heading}</h1>
      <p className="copy mt-4 text-base leading-6">
        We are happy to help you finish your order. Tell us what you are looking for and your local {SITE_NAME} team will send your quote and go over delivery, financing and payment options with you.
      </p>
      <CouponOnly>
        <p className="copy mt-3 text-base leading-6 font-semibold text-coupon-green">
          ✓ Your cart&apos;s local store coupon is applied to your quote. Nothing to enter.
        </p>
      </CouponOnly>
      <p className="copy mt-3 text-base leading-6">
        Prefer to write? Email customer service at <a className="text-brand-blue underline" href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>
      <h2 id="quote" className="mt-10 text-2xl font-bold">Request your quote</h2>
      <SiteForm kind="quote" />
    </section>
  );
}
