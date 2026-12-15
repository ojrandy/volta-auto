import { FaqAccordion } from "@/components/home/faq-accordion";
import type { Faq } from "@/lib/listings";

/** FAQ answers are crawl HTML that was allow-list sanitized at crawl time. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-[1140px] px-7 pt-14 pb-[42px] md:px-12 lg:px-0">
      <h2 id="faq-heading" className="mb-[25px] text-center text-4xl leading-[46px] font-extrabold lg:text-[40px] lg:leading-[50px]">FAQs</h2>
      <FaqAccordion items={faqs.map((f) => ({ question: f.question, answer: <div className="[&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3" dangerouslySetInnerHTML={{ __html: f.answerHtml }} /> }))} />
    </section>
  );
}
