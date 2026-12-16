import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { PublishSwitch } from "@/components/admin/publish-switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyRow, TableCard } from "@/components/admin/ui-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { setProductPublished } from "@/server/actions/admin/products";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 25;
const usd = (n: number | null) => (n == null ? "—" : `$${n.toLocaleString("en-US")}`);

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const where = q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] } : {};
  const [rows, total] = await Promise.all([
    db.product.findMany({ where, include: { category: { select: { name: true } } }, orderBy: [{ category: { sort: "asc" } }, { name: "asc" }], take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.product.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Products" description="Create, price and publish what appears on the site." />
      <TableCard
        toolbar={
        <form method="get" action="/admin/products/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search name or slug" aria-label="Search products" className="w-64" />
            <Button type="submit">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/products/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/products/" params={{ q }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead>Published</TableHead>
              <TableHead><span className="sr-only">Edit</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}<span className="ml-2 text-xs text-muted-foreground">/{p.slug}/</span></TableCell>
                <TableCell>{p.category.name}</TableCell>
                <TableCell className="text-right tabular-nums">{usd(p.factoryPrice)}</TableCell>
                <TableCell><PublishSwitch id={p.id} checked={p.published} action={setProductPublished} label={`Published: ${p.name}`} /></TableCell>
                <TableCell className="text-right"><Button asChild variant="outline" size="sm"><Link href={`/admin/products/${p.slug}/`}>Edit</Link></Button></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={5}>No products match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
