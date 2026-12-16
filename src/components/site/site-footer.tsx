import Image from "next/image";
import Link from "next/link";
import { FOOTER_MENU, FOOTER_SERVICE } from "@/lib/site-nav";
import { FacebookIcon } from "./facebook-icon";
import { TiktokIcon } from "./tiktok-icon";

const LEGAL =
  "*The Wells Fargo Outdoor Solutions credit card is issued by Wells Fargo Bank, N.A., an Equal Housing Lender. Special terms apply to qualifying purchases charged with approved credit. The special terms APR will continue to apply until all qualifying purchases are paid in full. The monthly payment for this purchase will be the amount that will pay for the purchase in full in equal payments during the promotional (special terms) period. The APR for Purchases will apply to certain fees such as a late payment fee or if you use the card for other transactions. For new accounts, the APR for Purchases is 28.99%. If you are charged interest in any billing cycle, the minimum interest charge will be $1.00. This information is accurate as of May 2025 and is subject to change. For current information, call us at 1-800-431-5921.";

const COMPANY =
  "We take great pride in being an employee-owned company. This unique business model fuels our commitment to excellence and underscores every decision. As employee owners, we are deeply invested in the quality of our products. We strive to provide the same level of quality that we would want for ourselves, ensuring that you can trust every product from us. We are more than just a business; we are a community, a family that truly belongs to those who build it daily.";

// Fixed (not new Date()) so the footer stays fully static under cacheComponents. Bump yearly.
const YEAR = 2026;

const link =
  "text-paper hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

export function SiteFooter() {
  const year = YEAR;
  return (
    <footer>
      <section aria-labelledby="financing-heading" className="bg-footer-blue px-3 py-[52px] text-center text-paper">
        <h2 id="financing-heading" className="text-base leading-6 font-bold">
          60 Months 0% APR Financing
          <Link href="/wells-fargo/" aria-label="Wells Fargo financing details" className="text-link-blue">*</Link>
        </h2>
        <p className="mx-auto mt-[5px] max-w-[1177px] text-[10px] leading-[15px]">{LEGAL}</p>
      </section>

      <div className="bg-footer-black text-paper">
        <div className="mx-auto max-w-[1200px] px-4 pt-12 md:px-[38px] lg:px-0">
          <div className="grid gap-10 md:min-h-[244px] md:grid-cols-[289px_241px_1fr] md:gap-0 lg:grid-cols-[minmax(0,600fr)_minmax(0,440fr)_160px]">
            <div className="flex flex-col items-center md:items-start md:pl-[15px] lg:pl-[14px]">
              <Link href="/">
                <Image src="/media/home/footer/2-1.png" alt="GOLFCARTS.COM" width={300} height={37} className="h-auto w-[270px] md:w-[258px] lg:w-[270px]" />
              </Link>
              <Image
                src="/media/home/footer/made-in-tennessee.png"
                alt="Made In Tennessee Golf Carts"
                width={119}
                height={130}
                className="mt-[10px] h-auto w-[119px] md:hidden lg:ml-[75px] lg:block"
              />
            </div>

            <nav aria-labelledby="footer-main-menu" className="text-center md:text-left">
              <h3 id="footer-main-menu" className="text-[17px] leading-[25.5px] font-bold">Main Menu</h3>
              <ul className="mt-[14px] grid grid-cols-2 md:w-[200px] md:grid-cols-[100px_100px] lg:w-auto lg:grid-cols-2 xl:w-[400px] xl:grid-cols-[196px_196px]">
                {FOOTER_MENU.map((l) => (
                  <li key={l.href} className="leading-8">
                    <Link href={l.href} className={link}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="text-center md:text-left">
              <nav aria-labelledby="footer-service">
                <h3 id="footer-service" className="text-[17px] leading-[25.5px] font-bold">Customer Service</h3>
                <ul className="mt-[14px]">
                  {FOOTER_SERVICE.map((l) => (
                    <li key={l.href} className="leading-8">
                      <Link href={l.href} className={link}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <ul className="mt-[55px] flex justify-center gap-[15px] md:mt-[113px] md:justify-end lg:mt-[70px] xl:ml-[-41px] xl:w-[244px]">
                <li>
                  <a href="https://www.facebook.com/golfcartscom/" target="_blank" rel="noopener noreferrer" aria-label="Facebook (opens in a new window)" className="flex size-[35px] items-center justify-center rounded-full border border-paper text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper">
                    <FacebookIcon className="h-4 w-[10px]" />
                  </a>
                </li>
                <li>
                  <a href="https://www.tiktok.com/@golfcartsdotcom" target="_blank" rel="noopener noreferrer" aria-label="TikTok (opens in a new window)" className="flex size-[35px] items-center justify-center rounded-full border border-paper text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper">
                    <TiktokIcon className="h-4 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-[18px] border-t border-footer-rule pb-[21px] pt-4 lg:pb-0 xl:-mx-10 md:mt-0 md:grid md:grid-cols-[1fr_240px] md:px-3 lg:grid-cols-[minmax(0,600px)_1fr]">
            <div>
              <p className="text-base leading-6 text-footer-muted">
                © {year} Whisper Carts, LLC, All Rights Reserved | {year}{" "}
                <Link href="/terms-of-use/" className={link}>Terms of Use</Link>
                {" | "}
                <Link href="/privacy-policy/" className={link}>Privacy Policy</Link>
              </p>
              <p className="mt-[5px] max-w-[575px] text-[10px] leading-[15px]">{COMPANY}</p>
            </div>
            <p className="mt-4 text-base leading-6 text-footer-muted md:mt-0 md:pr-3 md:text-right">
              Managed by{" "}
              <a href="https://digitalengage.net/" target="_blank" rel="noopener noreferrer" className={link}>Digital Engage</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
