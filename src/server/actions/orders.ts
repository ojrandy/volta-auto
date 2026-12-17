"use server";

import { randomBytes } from "node:crypto";
import { refresh } from "next/cache";
import { SITE_EMAIL } from "@/lib/brand";
import { getProduct } from "@/lib/catalog";
import { optionsTotal, visibleGroups } from "@/lib/catalog-types";
import { countryName } from "@/lib/countries";
import { couponsActive } from "@/lib/coupons";
import type { FormState } from "@/lib/form-state";
import { MAX_RECEIPT_BYTES, TERMS_VERSION, unitPricing } from "@/lib/order-shared";
import { checkoutSchema } from "@/lib/order-validators";
import { getShopItem } from "@/lib/shop";
import { notify } from "@/server/mail";
import { blockedCountries, mailCustomer, orderPath, validToken } from "@/server/orders";
import { limited } from "@/server/rate-limit";

export type PlaceResult = { ok: true; url: string } | { ok: false; error: string; fields?: Record<string, string> };

type Line = { productId: string; slug: string; name: string; options: { group: string; choices: string[] }[]; unitPrice: number; quantity: number; oneOff: boolean; discount: number };

/** Prices every line from our own data. Nothing the browser says about money is read. */
async function priceLines(lines: { slug: string; quantity: number; selection: Record<string, string[]>; salesperson?: string }[]): Promise<Line[] | string> {
  const { db } = await import("@/lib/db");
  const rows = await db.product.findMany({ where: { slug: { in: lines.map((l) => l.slug) }, published: true }, select: { id: true, slug: true, name: true, oneOff: true, availability: true } });
  const couponsOn = couponsActive();
  const out: Line[] = [];
  const singles = new Set<string>();

  for (const l of lines) {
    const row = rows.find((r) => r.slug === l.slug);
    const product = row ? await getProduct(l.slug) : undefined;
    const item = row && !product ? await getShopItem(l.slug) : null;
    if (!row || (!product && !item)) return "An item in your cart is no longer available. Remove it and try again.";
    if (row.oneOff && (row.availability !== "AVAILABLE" || singles.has(row.id))) return `${row.name} is no longer available.`;
    if (row.oneOff) singles.add(row.id);

    let options: Line["options"] = [];
    let extras = 0;
    if (product) {
      const shown = visibleGroups(product.options, l.selection);
      const selection: Record<string, string[]> = {};
      for (const g of shown) {
        if (g.type === "select") continue;
        const labels = (l.selection[g.key] ?? []).filter((x) => g.choices.some((c) => c.label === x));
        if (labels.length) selection[g.key] = g.type === "checkbox" ? labels : labels.slice(0, 1);
        else if (g.required) return `Choose "${g.label}" for ${row.name}.`;
      }
      extras = optionsTotal(product.options, selection);
      options = shown.flatMap((g) => (selection[g.key] ? [{ group: g.label, choices: selection[g.key] }] : []));
      if (l.salesperson) options.push({ group: "Salesperson", choices: [l.salesperson] });
    }
    const price = product ? unitPricing(product.price, extras, couponsOn) : unitPricing({ price: item!.price, cash: null, couponPrice: null, hasCoupon: false }, 0, couponsOn);
    if (!price) return `${row.name} has no online price. Please ask for a quote.`;
    out.push({ productId: row.id, slug: row.slug, name: row.name, options, unitPrice: price.unit, discount: price.discount, quantity: row.oneOff ? 1 : l.quantity, oneOff: row.oneOff });
  }
  return out;
}

export async function placeOrder(raw: unknown): Promise<PlaceResult> {
  // Bots fill the hidden field: pretend it worked, store nothing.
  if (typeof raw === "object" && raw !== null && "website" in raw && raw.website) return { ok: true, url: "/" };
  if (await limited("order")) return { ok: false, error: "Too many requests. Please try again in a few minutes." };
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: fields.lines ?? "Please check the highlighted fields.", fields };
  }
  const d = parsed.data;

  let order: { id: string; number: string; name: string; email: string };
  let summary: string;
  try {
    const { db } = await import("@/lib/db");
    if ((await blockedCountries()).includes(d.country)) return { ok: false, error: `We are not able to sell to ${countryName(d.country)}.`, fields: { country: "Not available" } };

    let method = `Other: ${d.otherMethod}`;
    if (d.method !== "other") {
      const m = await db.paymentMethod.findFirst({ where: { id: d.method, enabled: true } });
      if (!m || (m.countries.length > 0 && !m.countries.includes(d.country))) return { ok: false, error: "Choose another payment method.", fields: { method: "Not available in your country" } };
      method = m.name;
    }

    const lines = await priceLines(d.lines);
    if (typeof lines === "string") return { ok: false, error: lines };
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const discount = lines.reduce((s, l) => s + l.discount * l.quantity, 0);

    order = await db.order.create({
      data: {
        number: `VC-${randomBytes(4).toString("hex").toUpperCase()}`,
        name: d.name,
        email: d.email,
        phone: d.phone,
        country: d.country,
        address: d.fulfilment === "PICKUP" ? "" : d.address,
        fulfilment: d.fulfilment,
        preferredMethod: method,
        paymentMethodId: d.method === "other" ? null : d.method,
        customerNote: d.note || null,
        subtotal,
        discount,
        total: subtotal - discount,
        termsVersion: TERMS_VERSION,
        termsAcceptedAt: new Date(),
        items: { create: lines.map((l) => ({ productId: l.productId, slug: l.slug, name: l.name, options: l.options, unitPrice: l.unitPrice, quantity: l.quantity, oneOff: l.oneOff })) },
      },
      select: { id: true, number: true, name: true, email: true },
    });
    summary = `${lines.map((l) => `${l.quantity} x ${l.name}: $${l.unitPrice}`).join("\n")}\nTotal before delivery: $${subtotal - discount}\nPayment: ${method}\n${d.name} <${d.email}> ${d.phone}, ${countryName(d.country)}`;
  } catch {
    return { ok: false, error: `We could not save your order right now. Please try again or email ${SITE_EMAIL}.` };
  }

  await notify(`New order ${order.number}`, summary, order.email);
  await mailCustomer(order, "received", "We received your order. We will check availability and the delivery cost, then send you the payment details. Please do not pay before that.");
  return { ok: true, url: orderPath(order.id) };
}

/** Current availability straight from the database, so a cached product page never offers a unit that was just reserved. */
export async function liveAvailability(slug: unknown): Promise<"AVAILABLE" | "RESERVED" | "SOLD" | null> {
  if (typeof slug !== "string" || slug.length > 200) return null;
  try {
    const { db } = await import("@/lib/db");
    const row = await db.product.findUnique({ where: { slug }, select: { availability: true } });
    return row?.availability ?? null;
  } catch {
    return null;
  }
}

/** The receipt's real type from its first bytes; the browser-supplied type is not trusted. */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const s = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (s(0, 4) === "RIFF" && s(8, 12) === "WEBP") return "image/webp";
  if (s(0, 5) === "%PDF-") return "application/pdf";
  return null;
}

export async function uploadReceipt(_prev: FormState, formData: FormData): Promise<FormState> {
  const fail = (message: string): FormState => ({ status: "error", message });
  if (await limited("receipt", 8)) return fail("Too many uploads. Please try again in a few minutes.");
  const id = String(formData.get("id") ?? "");
  if (!id || !validToken(id, String(formData.get("token") ?? ""))) return fail("This order link is not valid.");
  const amount = Number(formData.get("amount"));
  if (!Number.isInteger(amount) || amount < 1 || amount > 10_000_000) return fail("Enter the amount you paid, in whole dollars.");
  const file = formData.get("receipt");
  if (!(file instanceof File) || file.size === 0) return fail("Choose a photo or PDF of your receipt.");
  if (file.size > MAX_RECEIPT_BYTES) return fail("The file is larger than 4 MB.");
  const data = new Uint8Array(await file.arrayBuffer());
  const contentType = sniff(data);
  if (!contentType) return fail("Only JPG, PNG, WebP or PDF files are allowed.");

  let order: { id: string; number: string; name: string; email: string };
  try {
    const { db } = await import("@/lib/db");
    order = await db.$transaction(async (tx) => {
      // Conditional update: a second submit, or an order that moved on, changes nothing.
      const moved = await tx.order.updateMany({ where: { id, status: { in: ["AWAITING_PAYMENT", "DEPOSIT_PAID"] } }, data: { status: "PROOF_SUBMITTED", holdUntil: null } });
      if (moved.count === 0) throw new Error("not-payable");
      await tx.paymentProof.create({ data: { orderId: id, data, contentType, amountClaimed: amount } });
      return tx.order.findUniqueOrThrow({ where: { id }, select: { id: true, number: true, name: true, email: true } });
    });
  } catch (e) {
    return fail(e instanceof Error && e.message === "not-payable" ? "This order is not waiting for a payment." : `We could not save your receipt. Please try again or email ${SITE_EMAIL}.`);
  }
  await notify(`Receipt to check: ${order.number}`, `${order.name} uploaded a receipt for $${amount}. Open the order in the dashboard.`, order.email);
  await mailCustomer(order, "receipt received", "We received your receipt. We will confirm once the money shows in our account.");
  refresh();
  return { status: "success", message: "Receipt received. We will confirm once the money shows in our account." };
}
