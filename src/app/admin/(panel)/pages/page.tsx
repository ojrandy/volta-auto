import Link from "next/link";
import { RowActions } from "@/components/admin/list-bits";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyRow, TableCard } from "@/components/admin/ui-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 50;

export default async function PagesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const where = q ? { OR: [{ title: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] } : {};
  const [rows, total] = await Promise.all([
    db.page.findMany({ where, orderBy: { title: "asc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.page.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Pages" description="Edit page copy and search-engine titles." />
      <TableCard
        toolbar={
        <form method="get" action="/admin/pages/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search title or slug" aria-label="Search pages" className="w-64" />
            <Button type="submit">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/pages/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/pages/" params={{ q }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>SEO title</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  <Link href={`/admin/pages/${p.slug}/`} className="text-primary hover:underline">{p.title}</Link>
                  <RowActions>
                    <Link href={`/admin/pages/${p.slug}/`}>Edit</Link>
                    <Link href={`/${p.slug}/`} target="_blank">View</Link>
                  </RowActions>
                </TableCell>
                <TableCell className="text-muted-foreground">/{p.slug}/</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{p.seoTitle ?? "—"}</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={3}>No pages match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
