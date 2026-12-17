import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { SITE_EMAIL, SITE_NAME } from "@/lib/brand";
import { FOOTER_COLUMNS } from "@/lib/site-nav";
import { Wordmark } from "./wordmark";

const LEGAL =
  "*The Wells Fargo Outdoor Solutions credit card is issued by Wells Fargo Bank, N.A., an Equal Housing Lender. Special terms apply to qualifying purchases charged with approved credit. The special terms APR will continue to apply until all qualifying purchases are paid in full. The monthly payment for this purchase will be the amount that will pay for the purchase in full in equal payments during the promotional (special terms) period. The APR for Purchases will apply to certain fees such as a late payment fee or if you use the card for other transactions. For new accounts, the APR for Purchases is 28.99%. If you are charged interest in any billing cycle, the minimum interest charge will be $1.00. This information is accurate as of May 2025 and is subject to change. For current information, call us at 1-800-431-5921.";

const COMPANY =
  "We take great pride in being an employee-owned company. This unique business model fuels our commitment to excellence and underscores every decision. As employee owners, we are deeply invested in the quality of our products. We strive to provide the same level of quality that we would want for ourselves, ensuring that you can trust every product from us. We are more than just a business; we are a community, a family that truly belongs to those who build it daily.";

// Fixed (not new Date()) so the footer stays fully static under cacheComponents. Bump yearly.
const YEAR = 2026;

const wrap = "mx-auto max-w-[1280px] px-5 md:px-[38px] xl:px-0";
const link = "hover:text-paper hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

export function SiteFooter() {
  return (
    <footer>
      <section aria-labelledby="financing-heading" className="bg-footer-blue py-10 text-center text-paper">
        <div className={wrap}>
          <h2 id="financing-heading" className="text-xl leading-7 font-bold">
            60 Months 0% APR Financing
            <Link href="/wells-fargo/" aria-label="Wells Fargo financing details" className={link}>*</Link>
          </h2>
          <p className="copy copy-center mx-auto mt-3 max-w-[900px] text-[11px] leading-[17px]">{LEGAL}</p>
        </div>
      </section>

      <div className="bg-footer-black text-paper">
        <div className={wrap}>
          {/* Brand row */}
          <div className="grid items-center justify-items-center gap-6 border-b border-footer-rule py-10 text-center lg:grid-cols-[220px_1fr_auto] lg:justify-items-start lg:gap-10 lg:text-left">
            <Link href="/" className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper">
              <Wordmark className="h-[100px]" />
            </Link>
            <div>
              <p className="max-w-[640px] text-[13px] leading-5 text-footer-muted">{COMPANY}</p>
              <a href={`mailto:${SITE_EMAIL}`} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-footer-muted/50 px-5 text-sm ${link}`}>
                <Mail aria-hidden="true" className="size-4" />
                {SITE_EMAIL}
              </a>
            </div>
            <Image src="/media/home/footer/made-in-tennessee.png" alt="Made In Tennessee Golf Carts" width={119} height={130} className="h-auto w-[96px]" />
          </div>

          {/* Link columns: equal widths, equal number of links */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-10 md:grid-cols-4 md:gap-x-10">
            {FOOTER_COLUMNS.map((col, i) => (
              <nav key={col.title} aria-labelledby={`footer-col-${i}`}>
                <h3 id={`footer-col-${i}`} className="text-sm leading-5 font-bold tracking-[0.1em] uppercase">{col.title}</h3>
                <ul className="mt-4 space-y-1">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      {/* min height keeps rows level when a label wraps on a narrow phone */}
                      <Link href={l.href} className={`flex min-h-10 items-center text-sm leading-5 text-footer-muted md:min-h-8 ${link}`}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-footer-rule py-6 text-center text-[13px] leading-5 text-footer-muted md:flex-row md:text-left">
            <p>© {YEAR} {SITE_NAME}. All Rights Reserved.</p>
            <ul className="flex gap-6">
              <li><Link href="/terms-of-use/" className={link}>Terms of Use</Link></li>
              <li><Link href="/privacy-policy/" className={link}>Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
