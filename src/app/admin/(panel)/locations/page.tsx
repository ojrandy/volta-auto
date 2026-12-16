import Link from "next/link";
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

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const where = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { city: { contains: q, mode: "insensitive" as const } }, { state: { contains: q, mode: "insensitive" as const } }, { zip: { contains: q } }] }
    : {};
  const [rows, total] = await Promise.all([
    db.location.findMany({ where, orderBy: [{ state: "asc" }, { city: "asc" }], take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.location.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Locations" description="Stores shown on the map and the store finder.">
        <Button asChild><Link href="/admin/locations/new/">New location</Link></Button>
      </PageHeader>
      <TableCard
        toolbar={
        <form method="get" action="/admin/locations/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search name, city, state, ZIP" aria-label="Search locations" className="w-64" />
            <Button type="submit">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/locations/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/locations/" params={{ q }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Active</TableHead>
              <TableHead><span className="sr-only">Edit</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="font-medium">{l.name}</TableCell>
                <TableCell>{l.city}, {l.state}</TableCell>
                <TableCell className="whitespace-nowrap">{l.phone ?? "—"}</TableCell>
                <TableCell><PublishSwitch id={l.id} checked={l.active} action={setLocationActive} label={`Active: ${l.name}`} /></TableCell>
                <TableCell className="text-right"><Button asChild variant="outline" size="sm"><Link href={`/admin/locations/${l.slug}/`}>Edit</Link></Button></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={5}>No locations match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
