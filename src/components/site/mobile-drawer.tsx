"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Plus, Minus, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavItem } from "@/lib/site-nav";

function Row({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const links = item.groups
    ? [
        ...(item.shopAll ? [item.shopAll] : [{ label: "All", href: item.href }]),
        ...item.groups.flatMap((g) => g.links),
      ]
    : [];

  if (!item.groups) {
    return (
      <li>
        <SheetClose asChild>
          <Link href={item.href} className="block py-[10px] text-sm leading-5 text-paper">
            {item.label}
          </Link>
        </SheetClose>
      </li>
    );
  }
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-[10px] pl-[5px] text-left text-sm leading-5 text-paper"
      >
        {item.label}
        {open ? <Minus className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      </button>
      {open && (
        <ul className="pb-2 pl-4">
          {links.map((l) => (
            <li key={l.href}>
              <SheetClose asChild>
                <Link href={l.href} className="block py-2 text-sm leading-5 text-paper/80">
                  {l.label}
                </Link>
              </SheetClose>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function MobileDrawer({ nav }: { nav: NavItem[] }) {
  return (
    <Sheet>
      <SheetTrigger
        aria-label="Open Menu"
        className="flex h-[30px] w-7 items-center justify-center text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
      >
        <Menu className="size-7" strokeWidth={2.5} aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[280px] gap-0 overflow-y-auto border-0 bg-ink p-6 text-paper ring-0 sm:max-w-[280px]"
      >
        <SheetClose
          aria-label="Close menu"
          className="absolute top-2 right-2 flex size-8 items-center justify-center text-paper focus-visible:outline-2 focus-visible:outline-paper"
        >
          <X className="size-5" aria-hidden="true" />
        </SheetClose>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile">
          <ul>
            {nav.map((item) => (
              <Row key={item.href} item={item} />
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
