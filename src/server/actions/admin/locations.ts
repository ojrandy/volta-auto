"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { locationSchema } from "@/lib/validators";
import { failed, invalid, isUnique, pick, publish, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

const idSchema = z.string().min(1).max(40);
const refresh = () => {
  publish(["locations"], ["/admin/locations/"]);
  revalidatePath("/locations", "layout");
};

export async function saveLocation(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(locationSchema, formData);
  const parsed = locationSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const { id, slug, ...data } = parsed.data;
  try {
    if (id) {
      // The slug is the public URL and never changes after creation.
      await db.location.update({ where: { id }, data });
    } else {
      if (!slug) return { status: "error", message: "Please check the highlighted fields.", fields: { slug: "Enter a slug" } };
      await db.location.create({ data: { ...data, slug } });
    }
  } catch (e) {
    if (isUnique(e)) return { status: "error", message: "Please check the highlighted fields.", fields: { slug: "That slug is already used" } };
    return failed("Could not save the location.");
  }
  refresh();
  if (!id) redirect(`/admin/locations/${slug}/`);
  return saved(data.active ? "Location saved." : "Location saved. It is inactive and hidden from the site.");
}

export async function setLocationActive(id: string, active: boolean) {
  await requireAdmin();
  const parsed = z.object({ id: idSchema, active: z.boolean() }).parse({ id, active });
  await db.location.update({ where: { id: parsed.id }, data: { active: parsed.active } });
  refresh();
}

export async function deleteLocation(formData: FormData) {
  await requireAdmin();
  await db.location.delete({ where: { id: idSchema.parse(formData.get("id")) } });
  refresh();
  redirect("/admin/locations/");
}
