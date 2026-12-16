import Link from "next/link";
import { FileText, Inbox, MapPin, Package } from "lucide-react";
import { AreaChart, BarList, Donut } from "@/components/admin/charts";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyRow, StatCard, StatusBadge, TableCard } from "@/components/admin/ui-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { overviewStats } from "@/lib/admin-stats";
import { requireAdmin } from "@/server/admin";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
const TYPES = ["CONTACT", "QUOTE", "FINANCE", "APPOINTMENT", "REGISTRATION"];
const STATUS_ORDER = ["NEW", "CONTACTED", "CLOSED", "SPAM"];

export default async function Overview() {
  await requireAdmin();
  const s = await overviewStats();
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/New_York" }).format(new Date()));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const typeItems = TYPES.map((t) => ({ label: t, value: s.byType.find((x) => x.label === t)?.value ?? 0 })).sort((a, b) => b.value - a.value);
  const statusItems = STATUS_ORDER.map((k) => ({ label: k, value: s.statusCount[k] ?? 0 })).filter((i) => i.value > 0);

  return (
    <>
      <PageHeader title={greeting} description="Here is what is happening with your leads and content.">
        <Button asChild variant="outline"><Link href="/admin/leads/?status=NEW"><Inbox /> Review new leads</Link></Button>
      </PageHeader>

      <section aria-label="Key numbers" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="New leads" value={s.newLeads} icon={Inbox} href="/admin/leads/?status=NEW" trend={s.trend} note="vs previous 30 days" />
        <StatCard label="Products" value={s.productsLive} icon={Package} href="/admin/products/" note={`${s.productsAll - s.productsLive} unpublished · ${s.productsAll} total`} />
        <StatCard label="Posts" value={s.postsLive} icon={FileText} href="/admin/posts/" note={`${s.postsAll - s.postsLive} unpublished · ${s.postsAll} total`} />
        <StatCard label="Locations" value={s.locationsLive} icon={MapPin} href="/admin/locations/" note={`${s.locationsAll - s.locationsLive} inactive · ${s.locationsAll} total`} />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Leads, last 30 days</CardTitle>
              <CardDescription>New submissions per day, spam excluded</CardDescription>
            </div>
            <Badge variant="info">{s.total30} total</Badge>
          </CardHeader>
          <CardContent><AreaChart data={s.last30} label="Leads per day" /></CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Leads by type</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent><BarList items={typeItems} /></CardContent>
        </Card>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pipeline</CardTitle>
              <CardDescription>All leads by status</CardDescription>
            </div>
          </CardHeader>
          <CardContent>{statusItems.length ? <Donut items={statusItems} centerLabel="leads" /> : <p className="py-8 text-center text-sm text-muted-foreground">Nothing here yet.</p>}</CardContent>
        </Card>

        <div className="xl:col-span-2">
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
