"use server";

import { SITE_EMAIL, SITE_NAME } from "@/lib/brand";
import type { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { appointmentSchema, contactSchema, financeSchema, quoteSchema, registrationSchema } from "@/lib/validators";
import { confirm, notify } from "@/server/mail";
import { limited } from "@/server/rate-limit";

type SubmissionType = "CONTACT" | "QUOTE" | "FINANCE" | "APPOINTMENT" | "REGISTRATION";
type Base = { firstName: string; lastName: string; email: string; phone: string; website: string };

const LABEL: Record<SubmissionType, string> = {
  CONTACT: "Contact request",
  QUOTE: "Quote request",
  FINANCE: "Financing inquiry",
  APPOINTMENT: "Appointment request",
  REGISTRATION: "Product registration",
};

/**
 * Shared pipeline: honeypot → rate limit → Zod → DB write → email → emailSent.
 * Provider and database errors never reach the visitor.
 */
async function run(type: SubmissionType, schema: z.ZodObject, formData: FormData, bucket: string): Promise<FormState> {
  const raw: Record<string, string> = {};
  for (const key of Object.keys(schema.shape)) raw[key] = String(formData.get(key) ?? "");

  // Bots fill the hidden field: pretend it worked, store nothing.
  if (raw.website) return { status: "success", message: "Thank you! We will be in touch soon." };

  if (await limited(bucket)) return { status: "error", message: `Too many requests. Please try again in a few minutes or email ${SITE_EMAIL}.`, values: raw };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { status: "error", message: "Please check the highlighted fields.", fields, values: raw };
  }

  const data = parsed.data as Base & Record<string, string>;
  delete (data as Partial<Base>).website;
  const name = `${data.firstName} ${data.lastName}`;
  let id: string;
  try {
    const { db } = await import("@/lib/db");
    const row = await db.submission.create({ data: { type, name, email: data.email, phone: data.phone, payload: data } });
    id = row.id;
  } catch {
    return { status: "error", message: `We could not save your request right now. Please try again or email ${SITE_EMAIL}.`, values: raw };
  }

  const lines = Object.entries(data).filter(([, v]) => v !== "").map(([k, v]) => `${k}: ${v}`);
  const sent = await notify(`${LABEL[type]}: ${name}`, lines.join("\n"), data.email);
  if (sent) {
    try {
      const { db } = await import("@/lib/db");
      await db.submission.update({ where: { id }, data: { emailSent: true } });
    } catch {
      // the lead is already saved
    }
  }
  // Plain confirmation; branded copy waits for the client's samples (docs/08 question 2).
  await confirm(data.email, `We received your ${LABEL[type].toLowerCase()}`, `Hi ${data.firstName},\n\nThank you for contacting ${SITE_NAME}. We received your request and will be in touch soon.\n\nCustomer service: ${SITE_EMAIL}`);

  return { status: "success", message: "Thank you! We received your request and will be in touch soon." };
}

export async function submitContact(_prev: FormState, formData: FormData) {
  return run("CONTACT", contactSchema, formData, "contact");
}
export async function submitQuote(_prev: FormState, formData: FormData) {
  return run("QUOTE", quoteSchema, formData, "quote");
}
export async function submitFinance(_prev: FormState, formData: FormData) {
  return run("FINANCE", financeSchema, formData, "finance");
}
export async function submitAppointment(_prev: FormState, formData: FormData) {
  return run("APPOINTMENT", appointmentSchema, formData, "appointment");
}
export async function submitRegistration(_prev: FormState, formData: FormData) {
  return run("REGISTRATION", registrationSchema, formData, "registration");
}
