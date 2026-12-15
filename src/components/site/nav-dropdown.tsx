"use client";

import Link from "next/link";
import { useState } from "react";
import type { NavItem } from "@/lib/site-nav";

/** Desktop dropdown: opens on hover or keyboard focus, closes on Escape or when focus leaves. */
export function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const id = `menu-${item.href.replaceAll("/", "")}`;

  return (
    <li
      className="static"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <Link
        href={item.href}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        className="flex h-[88px] items-center text-sm text-nav-ink hover:text-tab-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue"
      >
        {item.label}&nbsp;▾
      </Link>
      <div
        id={id}
        hidden={!open}
        className="absolute top-full z-50 w-[275px] -translate-x-5 bg-menu-bg px-5 pt-[29px] pb-[15px] shadow-menu"
      >
        {item.shopAll && (
          <Link
            href={item.shopAll.href}
            className="mb-2 inline-block rounded-[30px] bg-charcoal px-5 py-[5px] text-sm leading-[18px] text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            {item.shopAll.label}
          </Link>
        )}
        {item.groups?.map((g, i) => (
          <div
            key={g.heading || i}
            className={i > 0 ? "mt-3 border-t border-footer-muted/40 pt-3" : ""}
          >
            {g.heading &&
              (g.href ? (
                <Link
                  href={g.href}
                  className="block text-sm leading-[25px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-brand-blue"
                >
                  {g.heading}
                </Link>
              ) : (
                <p className="text-xl leading-[25px] font-bold text-ink">
                  {g.heading}
                </p>
              ))}
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="block text-sm leading-[26px] text-nav-ink hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-brand-blue"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </li>
  );
}
