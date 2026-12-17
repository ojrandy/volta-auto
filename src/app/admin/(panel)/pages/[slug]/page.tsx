import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaField, FormShell, Section, TextField } from "@/components/admin/form";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { savePage } from "@/server/actions/admin/pages";
import { requireAdmin } from "@/server/admin";

export default async function EditPagePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const page = await db.page.findUnique({ where: { slug } });
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title}>
        <Button asChild variant="outline"><Link href={`/${page.slug}/`} target="_blank">View on site</Link></Button>
      </PageHeader>
      <FormShell action={savePage} submit="Update" side={<p className="text-sm text-muted-foreground">Saving updates the live page straight away.</p>}>
        <input type="hidden" name="id" value={page.id} />
        <Section title="Content">
          <TextField name="title" label="Title" defaultValue={page.title} required />
          <AreaField name="body" label="Body (HTML)" defaultValue={page.body} rows={24} className="font-mono text-xs" hint="Scripts, styles, iframes and event handlers are removed on save." />
        </Section>
        <Section title="Search engines">
          <TextField name="seoTitle" label="SEO title" defaultValue={page.seoTitle} />
          <AreaField name="seoDesc" label="SEO description" defaultValue={page.seoDesc} rows={3} />
        </Section>
      </FormShell>
    </>
  );
}
