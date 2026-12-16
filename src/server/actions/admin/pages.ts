"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { clean } from "@/lib/sanitize";
import { pageSchema } from "@/lib/validators";
import { failed, invalid, pick, publish, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

export async function savePage(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(pageSchema, formData);
  const parsed = pageSchema.safeParse(raw);
  if (!parsed.success) {
    delete raw.body;
    return invalid(parsed.error, raw);
  }
  const { id, body, ...rest } = parsed.data;
  let slug: string;
  try {
    const row = await db.page.update({ where: { id }, data: { ...rest, body: clean(body) }, select: { slug: true } });
    slug = row.slug;
  } catch {
    return failed("Could not save the page.");
  }
  publish(["pages"], ["/admin/pages/"]);
  revalidatePath(slug === "home" ? "/" : `/${slug}/`);
  return saved("Page saved.");
}
