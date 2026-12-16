"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { leadUpdateSchema } from "@/lib/validators";
import { failed, invalid, pick, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

/** NEW → CONTACTED → CLOSED, or SPAM (hidden from the default list). Status and note save together. */
export async function updateLead(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(leadUpdateSchema, formData);
  const parsed = leadUpdateSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  try {
    await db.submission.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status, note: parsed.data.note } });
  } catch {
    return failed("Could not save. The lead may have been removed.");
  }
  revalidatePath("/admin", "layout");
  return saved("Lead updated.");
}
