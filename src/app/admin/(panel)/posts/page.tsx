import Link from "next/link";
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

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const where = q ? { OR: [{ title: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] } : {};
  const [rows, total] = await Promise.all([
    db.post.findMany({ where, orderBy: { publishedAt: "desc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.post.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Posts" description="Write and schedule blog posts.">
        <Button asChild><Link href="/admin/posts/new/">New post</Link></Button>
      </PageHeader>
      <TableCard
        toolbar={
        <form method="get" action="/admin/posts/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="Search title or slug" aria-label="Search posts" className="w-64" />
            <Button type="submit">Search</Button>
            {q && <Button asChild variant="ghost"><Link href="/admin/posts/">Clear</Link></Button>}
          </form>
        }
        footer={
        <Pager base="/admin/posts/" params={{ q }} page={page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Published</TableHead>
              <TableHead><span className="sr-only">Edit</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-md truncate font-medium">{p.title}</TableCell>
                <TableCell>{p.category ?? "—"}</TableCell>
                <TableCell className="whitespace-nowrap">{fmt.format(p.publishedAt)}</TableCell>
                <TableCell><PublishSwitch id={p.id} checked={p.published} action={setPostPublished} label={`Published: ${p.title}`} /></TableCell>
                <TableCell className="text-right"><Button asChild variant="outline" size="sm"><Link href={`/admin/posts/${p.slug}/`}>Edit</Link></Button></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={5}>No posts match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>
    </>
  );
}
