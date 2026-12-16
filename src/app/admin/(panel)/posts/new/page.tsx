import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/server/admin";

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New post" />
      <PostForm />
    </>
  );
}
