"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { settingsSchema } from "@/lib/validators";
import { failed, invalid, pick, publish, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(settingsSchema, formData);
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const d = parsed.data;
  const announcement = { title: d.announcementTitle, offer: d.announcementOffer, buttonLabel: d.announcementButton, href: d.announcementHref, enabled: d.announcementEnabled };
  const site = {
    phones: { sales: d.phoneSales, support: d.phoneSupport },
    hours: d.hours,
    notifyEmail: d.notifyEmail,
    legal: d.legal,
    social: { facebook: d.facebook, instagram: d.instagram, youtube: d.youtube, x: d.x },
  };
  try {
    await db.$transaction([
      db.setting.upsert({ where: { key: "announcement" }, update: { value: announcement }, create: { key: "announcement", value: announcement } }),
      db.setting.upsert({ where: { key: "site" }, update: { value: site }, create: { key: "site", value: site } }),
    ]);
  } catch {
    return failed("Could not save the settings.");
  }
  publish(["settings"], ["/admin/settings/"]);
  revalidatePath("/", "layout"); // the announcement bar is on every page
  return saved("Settings saved.");
}
