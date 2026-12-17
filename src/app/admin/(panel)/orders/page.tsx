import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { StatusTabs } from "@/components/admin/list-bits";
import { EmptyRow, TableCard } from "@/components/admin/ui-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/order-shared";
import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 25;
const fmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" });
const STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[];
const TONE: Record<OrderStatus, "info" | "warning" | "success" | "neutral" | "destructive"> = {
  NEW: "info",
  AWAITING_PAYMENT: "warning",
  PROOF_SUBMITTED: "info",
  DEPOSIT_PAID: "warning",
  PAID: "success",
  DISPATCHED: "success",
  DELIVERED: "neutral",
  CANCELLED: "destructive",
};
const clock = () => Date.now();
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const page = Math.min(10_000, Math.max(1, Number(sp.page) || 1));
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ number: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const [rows, total, groups] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, include: { items: { select: { name: true, quantity: true } } } }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: OrderStatus) => groups.find((g) => g.status === s)?._count._all ?? 0;
  const all = groups.reduce((n, g) => n + g._count._all, 0);
  const href = (s?: string) => `/admin/orders/${s ? `?status=${s}` : ""}`;
  const now = clock();

  return (
    <>
      <PageHeader title="Orders" description="Confirm availability, check receipts, mark sold, dispatch." />
      <StatusTabs items={[{ label: "All", count: all, href: href(), active: !status }, ...STATUSES.map((s) => ({ label: STATUS_LABEL[s], count: count(s), href: href(s), active: status === s }))]} />
      <TableCard
        toolbar={
          <form method="get" action="/admin/orders/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Order number, name or email" aria-label="Search orders" className="w-64" />
            {status && <input type="hidden" name="status" value={status} />}
            <Button type="submit">Search</Button>
            {q && <Button asChild variant="ghost"><Link href={href(status)}>Clear</Link></Button>}
          </form>
        }
        footer={<Pager base="/admin/orders/" params={{ status, q }} page={page} pageSize={PAGE_SIZE} total={total} />}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="whitespace-nowrap">
                  <Link className="font-medium underline-offset-4 hover:underline" href={`/admin/orders/${o.id}/`}>{o.number}</Link>
                  <p className="text-xs text-muted-foreground">{fmt.format(o.createdAt)}</p>
                </TableCell>
                <TableCell>{o.name}<p className="text-xs text-muted-foreground">{o.email}</p></TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">{usd(o.total)}{o.amountPaid > 0 && <p className="text-xs text-muted-foreground">paid {usd(o.amountPaid)}</p>}</TableCell>
                <TableCell className="space-x-1 whitespace-nowrap">
                  <Badge variant={TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
                  {o.status === "AWAITING_PAYMENT" && o.holdUntil && o.holdUntil.getTime() < now && <Badge variant="destructive">Hold expired</Badge>}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={5}>No orders yet. They appear here when a customer checks out.</EmptyRow>}
          </TableBody>
        </Table>
      </TableCard>
    </>
  );
}
