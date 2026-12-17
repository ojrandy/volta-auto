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
import { setPostPublished } from "@/server/actions/admin/posts";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 25;
const fmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; status?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const status = sp.status === "published" || sp.status === "drafts" ? sp.status : undefined;
  const found = q ? { OR: [{ title: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] } : {};
  const where = { ...found, ...(status && { published: status === "published" }) };
  const [rows, total, all, live] = await Promise.all([
    db.post.findMany({ where, orderBy: { publishedAt: "desc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.post.count({ where }),
    db.post.count({ where: found }),
    db.post.count({ where: { ...found, published: true } }),
  ]);
  const tab = (value?: string) => {
    const p = new URLSearchParams(Object.entries({ q, status: value }).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/posts/${p ? `?${p}` : ""}`;
  };
  return (
    <>
      <PageHeader title="Posts">
        <Button asChild variant="outline" size="sm"><Link href="/admin/posts/new/">Add New</Link></Button>
      </PageHeader>
      <StatusTabs items={[
        { label: "All", count: all, href: tab(), active: !status },
        { label: "Published", count: live, href: tab("published"), active: status === "published" },
        { label: "Drafts", count: all - live, href: tab("drafts"), active: status === "drafts" },
      ]} />
      <TableCard
        toolbar={
        <form method="get" action="/admin/posts/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search title or slug" aria-label="Search posts" className="w-64" />
            {status && <input type="hidden" name="status" value={status} />}
            <Button type="submit" variant="outline">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/posts/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/posts/" params={{ q, status }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Published</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-md font-medium">
                  <Link href={`/admin/posts/${p.slug}/`} className="text-primary hover:underline">{p.title}</Link>
                  <RowActions>
                    <Link href={`/admin/posts/${p.slug}/`}>Edit</Link>
                    <Link href={`/${p.slug}/`} target="_blank">View</Link>
                  </RowActions>
                </TableCell>
                <TableCell>{p.category ?? "—"}</TableCell>
                <TableCell className="whitespace-nowrap">{fmt.format(p.publishedAt)}</TableCell>
                <TableCell><PublishSwitch id={p.id} checked={p.published} action={setPostPublished} label={`Published: ${p.title}`} /></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={4}>No posts match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
