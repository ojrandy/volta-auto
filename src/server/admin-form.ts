import "server-only";
import { updateTag, revalidatePath } from "next/cache";
import type { z } from "zod";
import type { FormState } from "@/lib/form-state";

/** Plain string values of a FormData for the keys of a schema; unknown keys are never read. */
export function pick(schema: z.ZodObject, formData: FormData): Record<string, string> {
  const raw: Record<string, string> = {};
  for (const key of Object.keys(schema.shape)) {
    const v = formData.get(key);
    if (typeof v === "string") raw[key] = v;
  }
  return raw;
}

export function invalid(error: z.ZodError, values: Record<string, string>): FormState {
  const fields: Record<string, string> = {};
  for (const i of error.issues) fields[String(i.path[0])] ??= i.message;
  // Editors without a text box of their own (images, options) would otherwise fail silently.
  const hidden = ["images", "options"].filter((k) => fields[k]).map((k) => `${k}: ${fields[k]}`);
  return { status: "error", message: hidden.length ? hidden.join(" · ") : "Please check the highlighted fields.", fields, values };
}

export const failed = (message: string, values?: Record<string, string>): FormState => ({ status: "error", message, values });
export const saved = (message = "Saved."): FormState => ({ status: "success", message });

/** A save always ends here: expire the cached data (read-your-own-writes) and the public paths it feeds. */
export function publish(tags: string[], paths: string[]) {
  for (const t of tags) updateTag(t);
  for (const p of paths) revalidatePath(p);
}

export const isUnique = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
