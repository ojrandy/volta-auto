"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SITE_EMAIL } from "@/lib/brand";
import { UTILITY_NAV, type NavItem } from "@/lib/site-nav";
import { MenuProductItem } from "./menu-product";
import { Wordmark } from "./wordmark";

const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-blue";
const row = `flex min-h-12 w-full items-center justify-between px-5 text-left text-[15px] leading-5 font-semibold text-nav-ink ${focus}`;

function Section({ item, open, onToggle }: { item: NavItem; open: boolean; onToggle: () => void }) {
  if (!item.columns) {
    return (
      <li className="border-b border-faq-rule">
        <SheetClose asChild>
          <Link href={item.href} className={row}>{item.label}</Link>
        </SheetClose>
      </li>
    );
  }
  return (
    <li className="border-b border-faq-rule">
      <button type="button" aria-expanded={open} onClick={onToggle} className={`${row} ${open ? "text-brand-blue" : ""}`}>
        {item.label}
        <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-4 bg-menu-bg px-5 py-4">
          {item.columns.map((c, i) => (
            <div key={c.heading ?? i}>
              {c.heading && <p className="mb-2 text-xs font-bold tracking-[0.1em] text-brand-blue uppercase">{c.heading}</p>}
              {c.links && (
                <ul>
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <SheetClose asChild>
                        <Link href={l.href} className={`block py-2 text-sm leading-5 text-nav-ink ${focus}`}>{l.label}</Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              )}
              {c.products && (
                <ul className="space-y-3">
                  {c.products.map((p) => (
                    <li key={p.slug}>
                      <SheetClose asChild>
                        <Link href={`/product/${p.slug}/`} className={`group flex items-center gap-3 ${focus}`}>
                          <MenuProductItem item={p} row />
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              )}
              {c.note && <p className="text-sm leading-6 text-nav-ink">{c.note}</p>}
              {c.viewAll && (
                <SheetClose asChild>
                  <Link href={c.viewAll.href} className={`mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-footer-black px-4 text-[13px] font-semibold text-paper ${focus}`}>
                    {c.viewAll.label}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </SheetClose>
              )}
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

export function MobileDrawer({ nav }: { nav: NavItem[] }) {
  // One section open at a time keeps the list short on a phone.
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Sheet>
      <SheetTrigger aria-label="Open Menu" className={`flex size-11 items-center justify-center text-ink ${focus}`}>
        <Menu className="size-7" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="gap-0 bg-paper p-0 data-[side=left]:w-[min(88vw,360px)]">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-faq-rule pr-2 pl-5">
          <SheetClose asChild>
            <Link href="/" className={focus}>
              <Wordmark className="h-[52px]" />
            </Link>
          </SheetClose>
          <SheetClose aria-label="Close menu" className={`flex size-11 items-center justify-center text-ink ${focus}`}>
            <X className="size-6" aria-hidden="true" />
          </SheetClose>
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain">
          <ul>
            {nav.map((item) => (
              <Section key={item.href} item={item} open={open === item.href} onToggle={() => setOpen(open === item.href ? null : item.href)} />
            ))}
          </ul>
          <ul className="py-3">
            {[{ label: "Shop All Categories", href: "/shop/" }, ...UTILITY_NAV, { label: "Locations", href: "/locations/" }].map((l) => (
              <li key={l.href}>
                <SheetClose asChild>
                  <Link href={l.href} className={`block px-5 py-2.5 text-sm leading-5 text-nav-ink ${focus}`}>{l.label}</Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <a href={`mailto:${SITE_EMAIL}`} className={`shrink-0 border-t border-faq-rule px-5 py-4 text-sm text-brand-blue ${focus}`}>{SITE_EMAIL}</a>
      </SheetContent>
    </Sheet>
  );
}
