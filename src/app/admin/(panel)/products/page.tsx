import Link from "next/link";
import { RowActions, StatusTabs } from "@/components/admin/list-bits";
import { NativeSelect } from "@/components/ui/native-select";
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

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; status?: string; category?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const status = sp.status === "published" || sp.status === "drafts" ? sp.status : undefined;
  const category = (sp.category ?? "").slice(0, 100) || undefined;
  const found = {
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] }),
    ...(category && { categoryId: category }),
  };
  const where = { ...found, ...(status && { published: status === "published" }) };
  const [rows, total, all, live, categories] = await Promise.all([
    db.product.findMany({ where, include: { category: { select: { name: true } } }, orderBy: [{ category: { sort: "asc" } }, { name: "asc" }], take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.product.count({ where }),
    db.product.count({ where: found }),
    db.product.count({ where: { ...found, published: true } }),
    db.category.findMany({ orderBy: [{ kind: "asc" }, { sort: "asc" }], select: { id: true, name: true } }),
  ]);
  const tab = (value?: string) => {
    const p = new URLSearchParams(Object.entries({ q, category, status: value }).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/products/${p ? `?${p}` : ""}`;
  };
  return (
    <>
      <PageHeader title="Products">
        <Button asChild variant="outline" size="sm"><Link href="/admin/products/new/">Add New</Link></Button>
      </PageHeader>
      <StatusTabs items={[
        { label: "All", count: all, href: tab(), active: !status },
        { label: "Published", count: live, href: tab("published"), active: status === "published" },
        { label: "Drafts", count: all - live, href: tab("drafts"), active: status === "drafts" },
      ]} />
      <TableCard
        toolbar={
        <form method="get" action="/admin/products/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search name or slug" aria-label="Search products" className="w-64" />
            <NativeSelect name="category" defaultValue={category ?? ""} aria-label="Category" className="w-52">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </NativeSelect>
            {status && <input type="hidden" name="status" value={status} />}
            <Button type="submit" variant="outline">Filter</Button>
            {(q || category) && <Button asChild variant="ghost"><Link href="/admin/products/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/products/" params={{ q, category, status }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead>Published</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  <Link href={`/admin/products/${p.slug}/`} className="text-primary hover:underline">{p.name}</Link>
                  <RowActions>
                    <Link href={`/admin/products/${p.slug}/`}>Edit</Link>
                    <Link href={`/product/${p.slug}/`} target="_blank">View</Link>
                  </RowActions>
                </TableCell>
                <TableCell>{p.category.name}</TableCell>
                <TableCell className="text-right tabular-nums">{usd(p.factoryPrice)}</TableCell>
                <TableCell><PublishSwitch id={p.id} checked={p.published} action={setProductPublished} label={`Published: ${p.name}`} /></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={4}>No products match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
