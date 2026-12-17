import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { House, Plus } from "lucide-react";
import { MobileNav, Sidebar } from "@/components/admin/admin-sidebar";
import { NewLeadsBadge, OrdersBadge, UserCard } from "@/components/admin/shell-parts";
import { SITE_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `Dashboard · ${SITE_NAME}`, robots: { index: false, follow: false } };

const NEW_LINKS = [
  { href: "/admin/products/new/", label: "Product" },
  { href: "/admin/posts/new/", label: "Post" },
  { href: "/admin/locations/new/", label: "Location" },
];
const barItem = "flex h-9 items-center gap-1.5 rounded px-2 text-[13px] outline-none hover:bg-admin-nav-hover focus-visible:ring-2 focus-visible:ring-ring";

/** Shell only. Layouts do not re-run on navigation, so every page and action checks the session itself (requireAdmin). */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const badge = (
    <Suspense fallback={null}>
      <NewLeadsBadge />
    </Suspense>
  );
  const ordersBadge = (
    <Suspense fallback={null}>
      <OrdersBadge />
    </Suspense>
  );
  return (
    <div className="admin flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 flex h-12 items-center gap-1 border-b-2 border-primary bg-admin-bar px-2 text-admin-nav-ink">
        <Suspense fallback={null}>
          <MobileNav badge={badge} ordersBadge={ordersBadge} />
        </Suspense>
        <Link href="/" target="_blank" className={barItem}>
          <House className="size-4" aria-hidden />
          <span className="font-display text-[15px] font-bold tracking-wide whitespace-nowrap uppercase italic">{SITE_NAME}</span>
          <span className="sr-only">(view site, opens in a new tab)</span>
        </Link>
        <div className="group relative">
          <button type="button" className={barItem}><Plus className="size-4" aria-hidden /> New</button>
          <ul className="absolute top-full left-0 hidden w-40 bg-admin-nav-hover py-1 shadow-lg group-focus-within:block group-hover:block">
            {NEW_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="block px-3 py-1.5 text-[13px] outline-none hover:text-admin-red-bright focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <Link href="/admin/orders/" className={`${barItem} hidden sm:flex`}>Orders {ordersBadge}</Link>
        <Link href="/admin/leads/?status=NEW" className={`${barItem} hidden sm:flex`}>New leads {badge}</Link>
        <div className="ml-auto">
          <Suspense fallback={<div className="h-9 w-24" />}>
            <UserCard />
          </Suspense>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden shrink-0 bg-admin-nav lg:block" aria-label="Sidebar">
          <Suspense fallback={<div className="w-52" />}>
            <Sidebar badge={badge} ordersBadge={ordersBadge} />
          </Suspense>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <div className="mx-auto w-full max-w-[1400px]">
            <Suspense fallback={<div className="h-64 animate-pulse rounded bg-muted" />}>{children}</Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
