"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FileText, Inbox, LayoutDashboard, MapPin, Menu, Newspaper, Package, Settings, Zap, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; badge?: boolean };
const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Workspace", items: [{ href: "/admin/", label: "Overview", icon: LayoutDashboard }, { href: "/admin/leads/", label: "Leads", icon: Inbox, badge: true }] },
  { title: "Content", items: [{ href: "/admin/products/", label: "Products", icon: Package }, { href: "/admin/posts/", label: "Posts", icon: Newspaper }, { href: "/admin/pages/", label: "Pages", icon: FileText }, { href: "/admin/locations/", label: "Locations", icon: MapPin }] },
  { title: "System", items: [{ href: "/admin/settings/", label: "Settings", icon: Settings }] },
];

function Brand() {
  return (
    <Link href="/admin/" className="flex items-center gap-3 rounded-lg px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30"><Zap className="size-5" /></span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-admin-nav-ink">Voltacrest</span>
        <span className="block text-[11px] text-admin-nav-muted">Admin console</span>
      </span>
    </Link>
  );
}

function Nav({ badge, onNavigate }: { badge: ReactNode; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-2">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="mb-2 px-3 text-[11px] font-medium tracking-wider text-admin-nav-muted uppercase">{g.title}</p>
          <ul className="space-y-1">
            {g.items.map((it) => {
              const active = it.href === "/admin/" ? path === "/admin/" || path === "/admin" : path.startsWith(it.href.slice(0, -1));
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-admin-nav-muted transition-colors outline-none hover:bg-admin-nav-hover hover:text-admin-nav-ink focus-visible:ring-2 focus-visible:ring-ring",
                      active && "bg-admin-nav-hover text-admin-nav-ink before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-primary",
                    )}
                  >
                    <it.icon className={cn("size-[18px]", active && "text-chart-2")} aria-hidden />
                    <span className="flex-1">{it.label}</span>
                    {it.badge && badge}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({ badge, footer }: { badge: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex h-full flex-col gap-4 py-5">
      <div className="px-3"><Brand /></div>
      <Nav badge={badge} />
      <div className="border-t border-white/10 px-3 pt-4">{footer}</div>
    </div>
  );
}

/** Below lg the sidebar lives in a drawer opened from the top bar. */
export function MobileNav({ badge, footer }: { badge: ReactNode; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label="Open menu" className="grid size-9 place-items-center rounded-lg border bg-card text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 max-w-[85vw] border-0 bg-admin-nav p-0 text-admin-nav-ink sm:max-w-72">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Admin navigation</SheetDescription>
        <div onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)} className="h-full">
          <Sidebar badge={badge} footer={footer} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
