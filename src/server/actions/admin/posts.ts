"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { clean } from "@/lib/sanitize";
import { postSchema } from "@/lib/validators";
import { failed, invalid, isUnique, pick, publish, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

const idSchema = z.string().min(1).max(40);
/** Posts are flat URLs (/<slug>/), plus the blog index and its pages. */
const refresh = (slug: string) => {
  publish(["posts"], ["/admin/posts/"]);
  revalidatePath(`/${slug}/`);
  revalidatePath("/blog", "layout");
};

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(postSchema, formData);
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) {
    delete raw.body;
    return invalid(parsed.error, raw);
  }
  const { id, slug, publishedAt, body, ...rest } = parsed.data;
  const data = { ...rest, body: clean(body), publishedAt: new Date(`${publishedAt}T12:00:00.000Z`) };
  let target = slug;
  try {
    if (id) {
      // The slug is the public URL and never changes after creation.
      target = (await db.post.update({ where: { id }, data, select: { slug: true } })).slug;
    } else {
      await db.post.create({ data: { ...data, slug } });
    }
  } catch (e) {
    if (isUnique(e)) return { status: "error", message: "Please check the highlighted fields.", fields: { slug: "That slug is already used" } };
    return failed("Could not save the post.");
  }
  refresh(target);
  if (!id) redirect(`/admin/posts/${target}/`);
  return saved(data.published ? "Post saved and live." : "Post saved. It is unpublished, so its URL returns 404.");
}

export async function setPostPublished(id: string, published: boolean) {
  await requireAdmin();
  const parsed = z.object({ id: idSchema, published: z.boolean() }).parse({ id, published });
  const row = await db.post.update({ where: { id: parsed.id }, data: { published: parsed.published }, select: { slug: true } });
  refresh(row.slug);
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const row = await db.post.delete({ where: { id: idSchema.parse(formData.get("id")) }, select: { slug: true } });
  refresh(row.slug);
  redirect("/admin/posts/");
}
