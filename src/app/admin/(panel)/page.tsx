import Link from "next/link";
import { FileText, Inbox, MapPin, Package, ShoppingBag } from "lucide-react";
import { AdminChart, type ChartKind } from "@/components/admin/charts";
import { Speedometer } from "@/components/admin/speedometer";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyRow, StatusBadge, TableCard } from "@/components/admin/ui-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { overviewStats, type Point } from "@/lib/admin-stats";
import { SITE_NAME } from "@/lib/brand";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
const TYPES = ["CONTACT", "QUOTE", "FINANCE", "APPOINTMENT", "REGISTRATION"];
const STATUS_ORDER = ["NEW", "CONTACTED", "CLOSED", "SPAM"];
const nice = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

function ChartBox({ title, kind, data, className }: { title: string; kind: ChartKind; data: Point[]; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="border-b py-2.5"><CardTitle className="text-[15px]">{title}</CardTitle></CardHeader>
      <CardContent>
        {data.some((d) => d.value > 0) ? <AdminChart kind={kind} data={data} label={title} /> : <p className="grid h-60 place-items-center text-sm text-muted-foreground">Nothing here yet.</p>}
      </CardContent>
    </Card>
  );
}

export default async function Overview() {
  await requireAdmin();
  const [s, newOrders, receipts] = await Promise.all([overviewStats(), db.order.count({ where: { status: "NEW" } }), db.order.count({ where: { status: "PROOF_SUBMITTED" } })]);
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/New_York" }).format(new Date()));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const typeItems = TYPES.map((t) => ({ label: nice(t), value: s.byType.find((x) => x.label === t)?.value ?? 0 })).sort((a, b) => b.value - a.value);
  const glance = [
    { label: "New orders", value: newOrders, icon: ShoppingBag, href: "/admin/orders/?status=NEW" },
    { label: "Receipts to check", value: receipts, icon: ShoppingBag, href: "/admin/orders/?status=PROOF_SUBMITTED" },
    { label: "New leads", value: s.newLeads, icon: Inbox, href: "/admin/leads/?status=NEW" },
    { label: "Products live", value: s.productsLive, icon: Package, href: "/admin/products/" },
    { label: "Posts live", value: s.postsLive, icon: FileText, href: "/admin/posts/" },
    { label: "Locations live", value: s.locationsLive, icon: MapPin, href: "/admin/locations/" },
  ];
  const statusItems = STATUS_ORDER.map((k) => ({ label: nice(k), value: s.statusCount[k] ?? 0 })).filter((i) => i.value > 0);

  return (
    <>
      <PageHeader title="Dashboard" />

      <section aria-label="Welcome" className="mb-4 flex items-center overflow-hidden rounded border-l-4 border-primary bg-admin-bar text-admin-nav-ink">
        <div className="min-w-0 flex-1 p-5 md:p-7">
          <h2 className="text-2xl font-bold">{greeting}. Welcome to {SITE_NAME}.</h2>
          <p className="mt-1 text-sm text-admin-nav-muted">
            {s.newLeads ? `${s.newLeads} new ${s.newLeads === 1 ? "lead is" : "leads are"} waiting for a reply.` : "No new leads are waiting."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild><Link href="/admin/leads/?status=NEW"><Inbox /> Review new leads</Link></Button>
            <Button asChild variant="secondary"><Link href="/admin/products/new/">Add a product</Link></Button>
          </div>
        </div>
        <Speedometer className="hidden h-44 w-60 shrink-0 md:block" />
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader className="border-b py-2.5"><CardTitle className="text-[15px]">At a Glance</CardTitle></CardHeader>
          <CardContent>
            <ul className="grid grid-cols-2 gap-4">
              {glance.map((g) => (
                <li key={g.label}>
                  <Link href={g.href} className="block rounded outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex items-center gap-2"><g.icon className="size-4 text-primary" aria-hidden /><span className="font-display text-3xl font-bold tabular-nums">{g.value}</span></span>
                    <span className="text-xs text-muted-foreground">{g.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
              {s.total30} {s.total30 === 1 ? "lead" : "leads"} in 30 days ({s.trend >= 0 ? "+" : ""}{s.trend}% on the 30 before).
            </p>
          </CardContent>
        </Card>
        <ChartBox className="xl:col-span-2" title="Leads per day, last 30 days" kind="line" data={s.last30} />
        <ChartBox title="Leads by type, last 30 days" kind="bar" data={typeItems} />
        <ChartBox title="All leads by status" kind="doughnut" data={statusItems} />
        <ChartBox title="Products by category (top 8)" kind="bar" data={s.byCategory} />
      </div>

      <section className="mt-4">
        <div>
          <TableCard
            toolbar={
              <>
                <div className="mr-auto">
                  <h2 className="text-sm font-semibold tracking-tight">Latest leads</h2>
                  <p className="text-xs text-muted-foreground">The six most recent submissions</p>
                </div>
                <Button asChild variant="outline" size="sm"><Link href="/admin/leads/">View all</Link></Button>
              </>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {s.latest.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>
                      <Link className="font-medium underline-offset-4 hover:underline" href={`/admin/leads/?lead=${l.id}`}>{l.name}</Link>
                      <p className="text-xs text-muted-foreground">{l.email}</p>
                    </TableCell>
                    <TableCell className="capitalize">{l.type.toLowerCase()}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{fmt.format(l.createdAt)}</TableCell>
                    <TableCell className="space-x-1 whitespace-nowrap">
                      <StatusBadge status={l.status} />
                      {!l.emailSent && <Badge variant="destructive">Email failed</Badge>}
                    </TableCell>
                  </TableRow>
                ))}
                {s.latest.length === 0 && <EmptyRow cols={4}>No leads yet. They appear here as soon as a visitor submits a form.</EmptyRow>}
              </TableBody>
            </Table>
          </TableCard>
        </div>
      </section>
    </>
  );
}
