import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { DeletePost, PostForm } from "@/components/admin/post-form";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const post = await db.post.findUnique({ where: { slug } });
  if (!post) notFound();
  return (
    <>
      <PageHeader title={post.title}>
        {post.published && <Button asChild variant="outline"><Link href={`/${post.slug}/`} target="_blank">View on site</Link></Button>}
        <DeletePost id={post.id} name={post.title} />
      </PageHeader>
      <PostForm post={post} />
    </>
  );
}
