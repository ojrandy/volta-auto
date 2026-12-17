"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { MenuColumn, NavItem } from "@/lib/site-nav";
import { MenuProductItem } from "./menu-product";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

function Column({ column, layout }: { column: MenuColumn; layout: "cards" | "rows" | "links" }) {
  return (
    <div className="flex min-w-0 flex-col">
      {column.heading && (
        <p className="mb-3 border-b border-faq-rule pb-2 text-xs leading-4 font-bold tracking-[0.1em] text-brand-blue uppercase">{column.heading}</p>
      )}
      {column.links && (
        <ul>
          {column.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={`block rounded-md py-1.5 text-sm leading-5 whitespace-nowrap text-nav-ink hover:text-brand-blue ${focus}`}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {column.products && column.products.length > 0 && (
        <ul className={layout === "cards" ? "grid grid-cols-4 gap-4" : "space-y-3"}>
          {column.products.map((p) => (
            <li key={p.slug}>
              <Link href={`/product/${p.slug}/`} className={`group rounded-[10px] ${layout === "cards" ? "block" : "flex items-center gap-3"} ${focus}`}>
                <MenuProductItem item={p} row={layout === "rows"} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {column.note && <p className="text-sm leading-6 text-nav-ink">{column.note}</p>}
      {column.viewAll && (
        <div className="mt-auto pt-4">
          <Link
            href={column.viewAll.href}
            className={`inline-flex items-center gap-2 rounded-full bg-footer-black px-5 py-2 text-[13px] leading-5 font-semibold text-paper hover:bg-brand-blue ${focus}`}
          >
            {column.viewAll.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

/** Category bar. Menus open on hover or keyboard focus; close on Escape, on a chosen link, or when focus leaves. */
export function DesktopNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ul className="mx-auto flex h-11 max-w-[1280px] items-stretch justify-between px-2 xl:justify-center xl:gap-3">
      {nav.map((item) => {
        const isOpen = open === item.href;
        const { columns } = item;
        const products = columns?.some((c) => c.products);
        const layout = !products ? "links" : columns!.length > 1 ? "rows" : "cards";
        // A single list is a small box under its item; everything else spans the header.
        const compact = columns?.length === 1 && !products;
        const id = `menu-${item.label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
        return (
          <li
            key={item.href}
            className={`flex ${compact ? "relative" : ""}`}
            onMouseEnter={() => setOpen(item.href)}
            onMouseLeave={() => setOpen(null)}
            onFocus={() => setOpen(item.href)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(null);
            }}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(null);
            }}
          >
            <Link
              href={item.href}
              aria-haspopup={columns ? "true" : undefined}
              aria-expanded={columns ? isOpen : undefined}
              aria-controls={columns ? id : undefined}
              className={`flex items-center gap-1 border-b-2 px-2 text-[13px] font-semibold whitespace-nowrap text-nav-ink hover:text-brand-blue focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-blue ${isOpen ? "border-brand-blue text-brand-blue" : "border-transparent"}`}
            >
              {item.label}
              {columns && <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />}
            </Link>
            {columns && (
              <div
                id={id}
                hidden={!isOpen}
                className={`absolute top-full z-50 border-t border-faq-rule bg-paper shadow-menu ${compact ? "right-0 w-[260px] rounded-b-[14px]" : "inset-x-0 max-h-[calc(100vh-150px)] overflow-y-auto"}`}
              >
                <div
                  className={
                    compact
                      ? "p-5"
                      : `mx-auto grid gap-10 px-6 py-6 ${columns.length > 1 ? "max-w-[1100px] grid-cols-3" : "max-w-[1000px] grid-cols-1"}`
                  }
                >
                  {columns.map((c, i) => (
                    <Column key={c.heading ?? i} column={c} layout={layout} />
                  ))}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
