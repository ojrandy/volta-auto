"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { clean } from "@/lib/sanitize";
import { productSchema } from "@/lib/validators";
import { failed, invalid, isUnique, pick, publish, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";
import { redirect } from "next/navigation";
import { z } from "zod";

const idSchema = z.string().min(1).max(40);

/** Catalog edits touch the product page, every listing and the home grid, so the whole public tree is refreshed. */
const refresh = () => {
  publish(["products"], ["/admin/products/"]);
  revalidatePath("/", "layout");
};

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(productSchema, formData);
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    delete raw.images;
    delete raw.options;
    return invalid(parsed.error, raw);
  }
  const { id, slug, images, options, description, ...cols } = parsed.data;
  const data = { ...cols, description: clean(description), images: images as Prisma.InputJsonValue, options: options as Prisma.InputJsonValue };

  let target: string;
  try {
    if (id) {
      const row = await db.product.update({ where: { id }, data, select: { slug: true } });
      target = row.slug;
    } else {
      if (!slug) return { status: "error", message: "Please check the highlighted fields.", fields: { slug: "Enter a slug" } };
      const category = await db.category.findUnique({ where: { id: cols.categoryId }, select: { slug: true } });
      if (!category) return failed("Choose a category.");
      const row = await db.product.create({ data: { ...data, slug, specs: { body: "", related: [], seo: {}, categories: [category.slug] } }, select: { slug: true } });
      target = row.slug;
    }
  } catch (e) {
    if (isUnique(e)) return { status: "error", message: "Please check the highlighted fields.", fields: { slug: "That slug is already used" } };
    return failed("Could not save the product.");
  }
  refresh();
  if (!id) redirect(`/admin/products/${target}/`);
  return saved("Product saved. The public page is updated.");
}

/** Soft delete: an unpublished product disappears from the site and keeps its data. */
export async function setProductPublished(id: string, published: boolean) {
  await requireAdmin();
  const parsed = z.object({ id: idSchema, published: z.boolean() }).parse({ id, published });
  await db.product.update({ where: { id: parsed.id }, data: { published: parsed.published } });
  refresh();
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  await db.product.delete({ where: { id } });
  refresh();
  redirect("/admin/products/");
}
