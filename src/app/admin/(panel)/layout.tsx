import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Plus, Search } from "lucide-react";
import { MobileNav, Sidebar } from "@/components/admin/admin-sidebar";
import { NewLeadsBadge, UserCard } from "@/components/admin/shell-parts";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin · Voltacrest", robots: { index: false, follow: false } };

/** Shell only. Layouts do not re-run on navigation, so every page and action checks the session itself (requireAdmin). */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const badge = (
    <Suspense fallback={null}>
      <NewLeadsBadge />
    </Suspense>
  );
  const footer = (
    <Suspense fallback={<div className="h-12" />}>
      <UserCard />
    </Suspense>
  );
  return (
    <div className="admin min-h-screen lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen bg-admin-nav lg:block" aria-label="Sidebar">
        <Suspense fallback={null}>
          <Sidebar badge={badge} footer={footer} />
        </Suspense>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/85 px-4 backdrop-blur md:px-8">
          <Suspense fallback={null}>
            <MobileNav badge={badge} footer={footer} />
          </Suspense>
          <form method="get" action="/admin/leads/" role="search" className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              name="q"
              type="search"
              placeholder="Search leads by name, email or phone"
              aria-label="Search leads"
              className="h-10 w-full rounded-full border bg-muted/60 pr-4 pl-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/30"
            />
          </form>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="outline" className="hidden h-9 sm:inline-flex">
              <Link href="/" target="_blank"><ExternalLink /> View site</Link>
            </Button>
            <Button asChild className="h-9">
              <Link href="/admin/products/new/"><Plus /> <span className="hidden sm:inline">New product</span><span className="sm:hidden">New</span></Link>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 md:p-8">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted/70" />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
