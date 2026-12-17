"use server";

import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { blockedSchema, newMethodSchema, paymentMethodSchema } from "@/lib/order-validators";
import { failed, invalid, isUnique, pick, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";

function expire() {
  updateTag("payment-methods");
  revalidatePath("/admin/payments/");
}

export async function savePaymentMethod(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(paymentMethodSchema, formData);
  const parsed = paymentMethodSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const { id, ...data } = parsed.data;
  if (data.enabled && !data.details) return failed("Add the account details before switching this method on.");
  await db.paymentMethod.update({ where: { id }, data });
  expire();
  return saved(data.enabled ? "Saved. Customers can choose it." : "Saved. It is switched off.");
}

export async function addPaymentMethod(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(newMethodSchema, formData);
  const parsed = newMethodSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const id = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!id || id === "other") return failed("Choose another name.");
  try {
    await db.paymentMethod.create({ data: { id, name: parsed.data.name, group: "Custom", sort: 1000 } });
  } catch (e) {
    return failed(isUnique(e) ? "That method already exists." : "Could not add the method.");
  }
  expire();
  return saved("Added. Fill in its details, then switch it on.");
}

export async function saveBlockedCountries(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(blockedSchema, formData);
  const parsed = blockedSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const value = parsed.data.blocked;
  await db.setting.upsert({ where: { key: "blockedCountries" }, update: { value }, create: { key: "blockedCountries", value } });
  expire();
  return saved("Saved.");
}
