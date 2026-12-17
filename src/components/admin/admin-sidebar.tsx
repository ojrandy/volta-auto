"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, FileText, Gauge, Inbox, Landmark, MapPin, Menu, Newspaper, Package, Settings, ShoppingBag, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; badge?: "leads" | "orders"; sub?: { href: string; label: string }[] };
const addNew = (base: string, all: string) => [{ href: base, label: all }, { href: `${base}new/`, label: "Add New" }];
const ITEMS: Item[] = [
  { href: "/admin/", label: "Dashboard", icon: Gauge },
  { href: "/admin/orders/", label: "Orders", icon: ShoppingBag, badge: "orders" },
  { href: "/admin/payments/", label: "Payments", icon: Landmark },
  { href: "/admin/leads/", label: "Leads", icon: Inbox, badge: "leads" },
  { href: "/admin/products/", label: "Products", icon: Package, sub: addNew("/admin/products/", "All Products") },
  { href: "/admin/posts/", label: "Posts", icon: Newspaper, sub: addNew("/admin/posts/", "All Posts") },
  { href: "/admin/pages/", label: "Pages", icon: FileText },
  { href: "/admin/locations/", label: "Locations", icon: MapPin, sub: addNew("/admin/locations/", "All Locations") },
  { href: "/admin/settings/", label: "Settings", icon: Settings },
];

const trim = (s: string) => s.replace(/\/$/, "");

type Badges = { badge: ReactNode; ordersBadge: ReactNode };

function Menu_({ badge, ordersBadge, folded }: Badges & { folded?: boolean }) {
  const path = trim(usePathname());
  return (
    <ul className="py-2">
      {ITEMS.map((it) => {
        const active = it.href === "/admin/" ? path === "/admin" : path.startsWith(trim(it.href));
        return (
          <li key={it.href} className="group relative">
            <Link
              href={it.href}
              aria-current={active ? "page" : undefined}
              title={folded ? it.label : undefined}
              className={cn(
                "flex min-h-10 items-center gap-2.5 border-l-4 border-transparent px-3 text-sm font-medium text-admin-nav-ink outline-none hover:border-admin-red-bright hover:bg-admin-nav-hover focus-visible:bg-admin-nav-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                active && "border-admin-red-bright bg-primary hover:bg-primary",
              )}
            >
              <it.icon className="size-[18px] shrink-0 opacity-85" aria-hidden />
              <span className={cn("flex-1", folded && "sr-only")}>{it.label}</span>
              {it.badge && !folded && (it.badge === "orders" ? ordersBadge : badge)}
            </Link>
            {it.sub && (
              // Open under the current section; a flyout on hover or keyboard focus for the others.
              <ul
                className={cn(
                  "bg-admin-nav-hover py-1",
                  active && !folded ? "block" : "absolute top-0 left-full z-50 hidden w-44 shadow-lg group-focus-within:block group-hover:block",
                )}
              >
                {it.sub.map((s) => (
                  <li key={s.href}>
                    <Link
                      href={s.href}
                      aria-current={path === trim(s.href) ? "page" : undefined}
                      className={cn("block py-1.5 pr-3 pl-10 text-[13px] text-admin-nav-muted outline-none hover:text-admin-nav-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", path === trim(s.href) && "font-semibold text-admin-nav-ink")}
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const KEY = "admin-menu-folded";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** Desktop menu. "Collapse menu" folds it to icons and is remembered in the browser. */
export function Sidebar({ badge, ordersBadge }: Badges) {
  const folded = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) === "1", () => false);
  const toggle = () => {
    localStorage.setItem(KEY, folded ? "0" : "1");
    listeners.forEach((l) => l());
  };
  return (
    <nav aria-label="Admin" className={cn("sticky top-12", folded ? "w-14" : "w-52")}>
      <Menu_ badge={badge} ordersBadge={ordersBadge} folded={folded} />
      <button type="button" onClick={toggle} aria-pressed={folded} className="flex min-h-10 w-full items-center gap-2.5 px-4 text-[13px] text-admin-nav-muted outline-none hover:text-admin-nav-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
        {folded ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        <span className={cn(folded && "sr-only")}>Collapse menu</span>
      </button>
    </nav>
  );
}

/** Below lg the menu lives in a drawer opened from the top bar. */
export function MobileNav({ badge, ordersBadge }: Badges) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label="Open menu" className="grid size-9 place-items-center rounded outline-none hover:bg-admin-nav-hover focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 max-w-[85vw] overflow-y-auto border-0 bg-admin-nav p-0 pt-10 text-admin-nav-ink sm:max-w-64">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Admin navigation</SheetDescription>
        <div onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <Menu_ badge={badge} ordersBadge={ordersBadge} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
