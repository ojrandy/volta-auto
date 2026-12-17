import Link from "next/link";
import { RowActions, StatusTabs } from "@/components/admin/list-bits";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { PublishSwitch } from "@/components/admin/publish-switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyRow, TableCard } from "@/components/admin/ui-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { setLocationActive } from "@/server/actions/admin/locations";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 25;

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; status?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const status = sp.status === "active" || sp.status === "inactive" ? sp.status : undefined;
  const found = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { city: { contains: q, mode: "insensitive" as const } }, { state: { contains: q, mode: "insensitive" as const } }, { zip: { contains: q } }] }
    : {};
  const where = { ...found, ...(status && { active: status === "active" }) };
  const [rows, total, all, live] = await Promise.all([
    db.location.findMany({ where, orderBy: [{ state: "asc" }, { city: "asc" }], take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.location.count({ where }),
    db.location.count({ where: found }),
    db.location.count({ where: { ...found, active: true } }),
  ]);
  const tab = (value?: string) => {
    const p = new URLSearchParams(Object.entries({ q, status: value }).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/locations/${p ? `?${p}` : ""}`;
  };
  return (
    <>
      <PageHeader title="Locations">
        <Button asChild variant="outline" size="sm"><Link href="/admin/locations/new/">Add New</Link></Button>
      </PageHeader>
      <StatusTabs items={[
        { label: "All", count: all, href: tab(), active: !status },
        { label: "Active", count: live, href: tab("active"), active: status === "active" },
        { label: "Inactive", count: all - live, href: tab("inactive"), active: status === "inactive" },
      ]} />
      <TableCard
        toolbar={
        <form method="get" action="/admin/locations/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search name, city, state, ZIP" aria-label="Search locations" className="w-64" />
            {status && <input type="hidden" name="status" value={status} />}
            <Button type="submit" variant="outline">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/locations/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/locations/" params={{ q, status }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-md font-medium">
                  <Link href={`/admin/locations/${p.slug}/`} className="text-primary hover:underline">{p.name}</Link>
                  <RowActions>
                    <Link href={`/admin/locations/${p.slug}/`}>Edit</Link>
                    <Link href={`/locations/${p.slug}/`} target="_blank">View</Link>
                  </RowActions>
                </TableCell>
                <TableCell>{p.city}, {p.state}</TableCell>
                <TableCell className="whitespace-nowrap">{p.phone ?? "—"}</TableCell>
                <TableCell><PublishSwitch id={p.id} checked={p.active} action={setLocationActive} label={`Active: ${p.name}`} /></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={4}>No locations match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
