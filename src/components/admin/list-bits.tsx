import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** "All (n) | Published (n) | Drafts (n)" above a list table. */
export function StatusTabs({ items }: { items: { label: string; count: number; href: string; active: boolean }[] }) {
  return (
    <nav aria-label="Filter by status" className="mb-3">
      <ul className="flex flex-wrap gap-y-1 text-[13px]">
        {items.map((i) => (
          <li key={i.label} className="border-r pr-2.5 pl-2.5 first:pl-0 last:border-r-0">
            <Link href={i.href} aria-current={i.active ? "page" : undefined} className={cn("text-primary underline-offset-4 hover:underline", i.active && "font-semibold text-foreground")}>
              {i.label} <span className="font-normal text-muted-foreground">({i.count})</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Small links under a row title. Always visible, so they work on touch screens and with the keyboard. */
export function RowActions({ children }: { children: ReactNode }) {
  return <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs font-normal [&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline">{children}</div>;
}
