import Link from "next/link";
import { getNav } from "@/lib/nav-menu";
import { UTILITY_NAV } from "@/lib/site-nav";
import { CartLink } from "@/components/cart/cart-link";
import { DesktopNav } from "./desktop-nav";
import { MobileDrawer } from "./mobile-drawer";
import { PinIcon } from "./pin-icon";
import { Wordmark } from "./wordmark";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

/** Phones and tablets: menu, centred logo, actions. From lg: logo and company links above a category bar. */
export async function SiteHeader() {
  const nav = await getNav();
  return (
    <header className="sticky top-0 z-40 bg-paper shadow-header">
      <div className="mx-auto grid h-16 max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center px-2 lg:flex lg:h-[76px] lg:px-4 xl:px-0">
        <div className="lg:hidden">
          <MobileDrawer nav={nav} />
        </div>

        <Link href="/" className={`shrink-0 ${focus}`}>
          <Wordmark className="h-[54px] lg:h-[68px]" />
        </Link>

        <nav aria-label="Company" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-6">
            {UTILITY_NAV.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`text-sm text-nav-ink hover:text-brand-blue ${focus}`}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-self-end lg:ml-6 lg:border-l lg:border-faq-rule lg:pl-4">
          <Link href="/locations/" aria-label="Locate a store" className={`flex h-11 min-w-10 items-center justify-center gap-2 text-sm text-ink ${focus}`}>
            <span className="hidden lg:inline">Locate</span>
            <PinIcon className="h-[22px] w-4 text-brand-blue" />
          </Link>
          <CartLink />
        </div>
      </div>
      <nav aria-label="Main" className="hidden border-t border-faq-rule lg:block">
        <DesktopNav nav={nav} />
      </nav>
    </header>
  );
}
