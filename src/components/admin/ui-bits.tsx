import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STATUS: Record<string, "info" | "warning" | "success" | "neutral"> = { NEW: "info", CONTACTED: "warning", CLOSED: "success", SPAM: "neutral" };

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={STATUS[status] ?? "neutral"}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
}

/** KPI tile: icon, label, big number, and either a trend pill or a plain note. */
export function StatCard({ label, value, icon: Icon, note, trend, href }: { label: string; value: ReactNode; icon: ComponentType<{ className?: string }>; note?: string; trend?: number; href?: string }) {
  const up = (trend ?? 0) >= 0;
  const body = (
    <CardContent className="flex items-start justify-between gap-3">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
        <div className="flex items-center gap-2 text-xs">
          {trend !== undefined && (
            <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium", up ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive")}>
              {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {Math.abs(trend)}%
            </span>
          )}
          {note && <span className="text-muted-foreground">{note}</span>}
        </div>
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
    </CardContent>
  );
  return href ? (
    <Link href={href} className="block rounded-xl transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"><Card>{body}</Card></Link>
  ) : (
    <Card>{body}</Card>
  );
}

/** Card that wraps a table: optional toolbar on top, optional footer (pager) below. Header cells get the dashboard style. */
export function TableCard({ toolbar, footer, children }: { toolbar?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      {toolbar && <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">{toolbar}</div>}
      <div className="[&_th]:h-10 [&_th]:bg-muted/50 [&_th]:px-4 [&_th]:text-xs [&_th]:font-medium [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:uppercase [&_td]:px-4 [&_td]:py-3">{children}</div>
      {footer && <div className="border-t px-4 py-3">{footer}</div>}
    </Card>
  );
}

export function EmptyRow({ cols, children }: { cols: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-10 text-center text-sm text-muted-foreground">{children}</td>
    </tr>
  );
}
