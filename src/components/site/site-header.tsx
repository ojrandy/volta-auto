import Image from "next/image";
import Link from "next/link";
import { NAV } from "@/lib/site-nav";
import { CartIcon } from "./cart-icon";
import { MobileDrawer } from "./mobile-drawer";
import { NavDropdown } from "./nav-dropdown";
import { PinIcon } from "./pin-icon";

// V1 has no cart (CLAUDE.md #10): the count is always 0 until V2.
const CART_COUNT = 0;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-paper shadow-header">
      <div className="relative flex h-[63px] items-center px-[15px] lg:h-[88px]">
        <div className="mr-4 lg:hidden">
          <MobileDrawer nav={NAV} />
        </div>

        <Link href="/" className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          <Image
            src="/media/home/header/cropped-WO-CN-logo.png"
            alt="Whisper Outdoor × Cart Nation"
            width={300}
            height={40}
            priority
            className="h-auto w-[175px] sm:w-[300px]"
          />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex items-center justify-center gap-3">
            {NAV.map((item) =>
              item.groups ? (
                <NavDropdown key={item.href} item={item} />
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-[88px] items-center text-sm text-nav-ink hover:text-tab-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-[10px] lg:ml-0 lg:gap-5">
          <Link
            href="/locations/"
            className="flex items-center gap-[10px] text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Locate
            <PinIcon className="h-5 w-[15px] text-brand-blue lg:h-[27px] lg:w-5" />
          </Link>
          <Link
            href="/cart/"
            aria-label={`Cart, ${CART_COUNT} items`}
            className="relative text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            <CartIcon className="h-5 w-[22px] lg:h-[27px] lg:w-[30px]" />
            <span
              aria-hidden="true"
              className="absolute -top-[14px] -right-[6px] flex size-[18px] items-center justify-center bg-paper text-sm leading-[18px] lg:-top-[19px] lg:-right-[11px]"
            >
              {CART_COUNT}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
