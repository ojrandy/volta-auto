import { AreaField, FormShell, Section, SwitchField, TextField } from "@/components/admin/form";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { ImageField } from "@/components/admin/image-fields";
import type { Post } from "@/generated/prisma/client";
import { deletePost, savePost } from "@/server/actions/admin/posts";

export function PostForm({ post }: { post?: Post }) {
  const date = (post?.publishedAt ?? new Date()).toISOString().slice(0, 10);
  return (
    <FormShell action={savePost} submit={post ? "Update" : "Publish"} side={<>
      <SwitchField name="published" label="Published" hint="Off returns 404 for the post's URL and hides it from the blog." defaultChecked={post?.published ?? true} />
      <TextField name="publishedAt" label="Publish date" type="date" defaultValue={date} required />
    </>}>
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <Section title="Post">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="title" label="Title" defaultValue={post?.title} required />
          <TextField name="slug" label="URL slug" defaultValue={post?.slug} readOnly={Boolean(post)} required={!post} hint={post ? `Public URL: /${post.slug}/ (cannot change after creation)` : "Cannot change after creation."} />
          <TextField name="category" label="Category" defaultValue={post?.category} />
        </div>
        <AreaField name="excerpt" label="Excerpt" defaultValue={post?.excerpt} rows={3} />
        <ImageField name="cover" label="Cover image" initial={post?.cover ?? null} />
      </Section>
      <Section title="Body">
        <AreaField
          name="body"
          label="Body (HTML)"
          defaultValue={post?.body}
          rows={22}
          required
          className="font-mono text-xs"
          hint="Allowed: h2–h4, p, br, a, strong, em, ul, ol, li, blockquote, img, table. Anything else (scripts, styles, iframes) is removed on save."
        />
      </Section>
    </FormShell>
  );
}

export const DeletePost = ({ id, name }: { id: string; name: string }) => <ConfirmDelete id={id} name={name} action={deletePost} />;
