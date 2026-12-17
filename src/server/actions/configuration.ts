"use server";

import { SITE_EMAIL } from "@/lib/brand";
import { getProduct } from "@/lib/catalog";
import { optionsTotal, visibleGroups } from "@/lib/catalog-types";
import { couponsActive } from "@/lib/coupons";
import { configurationSchema, coordsSchema, zipSchema } from "@/lib/validators";
import { notify } from "@/server/mail";
import { limited } from "@/server/rate-limit";
import { nearestByCoords, nearestByZip, type Store } from "@/server/stores";

export type SubmitResult = { ok: true } | { ok: false; error: string; fields?: Record<string, string> };
export type StoreResult = { ok: true; store: Pick<Store, "name" | "city" | "state" | "zip" | "phone" | "url" | "slug"> } | { ok: false; error: string };

const pick = (s: Store | null): StoreResult =>
  s ? { ok: true, store: { name: s.name, city: s.city, state: s.state, zip: s.zip, phone: s.phone, url: s.url, slug: s.slug } } : { ok: false, error: "No store found." };

export async function findStoreByZip(zip: string): Promise<StoreResult> {
  const z = zipSchema.safeParse(zip);
  if (!z.success) return { ok: false, error: z.error.issues[0].message };
  return pick(await nearestByZip(z.data));
}

export async function findStoreByCoords(lat: number, lng: number): Promise<StoreResult> {
  const c = coordsSchema.safeParse({ lat, lng });
  if (!c.success) return { ok: false, error: "Location unavailable." };
  return pick(await nearestByCoords(c.data.lat, c.data.lng));
}

/** ADD TO CART / GET MY LOCAL COUPON: validate, recompute the total on the server, DB write first, email second. */
export async function submitConfiguration(raw: unknown): Promise<SubmitResult> {
  // Bots fill the hidden field: pretend it worked, store nothing.
  if (typeof raw === "object" && raw !== null && "website" in raw && raw.website) return { ok: true };
  if (await limited("configuration")) return { ok: false, error: "Too many requests. Please try again in a few minutes." };
  const parsed = configurationSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const input = parsed.data;
  const couponsOn = couponsActive();
  if (input.intent === "coupon" && !couponsOn) return { ok: false, error: "This coupon has ended." };
  const product = await getProduct(input.slug);
  if (!product) return { ok: false, error: "This product is no longer available." };

  // Keep only selections that exist in the visible groups; the client total is never trusted.
  const shown = visibleGroups(product.options, input.selection);
  const selection: Record<string, string[]> = {};
  for (const g of shown) {
    const labels = (input.selection[g.key] ?? []).filter((l) => g.choices.some((c) => c.label === l));
    if (labels.length) selection[g.key] = g.type === "checkbox" ? labels : labels.slice(0, 1);
  }
  const extras = optionsTotal(product.options, selection);
  const p = product.price;
  const couponPrice = couponsOn && p.hasCoupon ? p.couponPrice : null;
  const payload = {
    intent: input.intent,
    product: { slug: product.slug, name: product.name },
    quantity: input.quantity,
    selections: shown.flatMap((g) => (selection[g.key] ? [{ group: g.label, choices: selection[g.key] }] : [])),
    optionsTotal: extras,
    factoryPrice: p.price,
    payInFullPrice: p.cash,
    couponApplied: couponPrice != null ? p.couponValue : null,
    totalWithCoupon: couponPrice != null ? couponPrice + extras : null,
    total: p.price != null ? p.price + extras : null,
    totalPayInFull: p.cash != null ? p.cash + extras : null,
    salesperson: input.salesperson || null,
    zip: input.zip || null,
  };

  let id: string | null = null;
  try {
    const { db } = await import("@/lib/db");
    const row = await db.product.findUnique({ where: { slug: product.slug }, select: { id: true } });
    const sub = await db.submission.create({
      data: { type: "QUOTE", name: input.name, email: input.email, phone: input.phone || null, payload, productId: row?.id ?? null },
    });
    id = sub.id;
  } catch {
    return { ok: false, error: `We could not save your request right now. Please email ${SITE_EMAIL}.` };
  }

  const sent = await notify(
    `${input.intent === "coupon" ? "Local coupon request" : "Add to cart"}: ${product.name}`,
    `${input.name} <${input.email}> ${input.phone ?? ""}\n\n${JSON.stringify(payload, null, 2)}`,
  );
  if (sent) {
    try {
      const { db } = await import("@/lib/db");
      await db.submission.update({ where: { id }, data: { emailSent: true } });
    } catch {
      // the lead is already saved
    }
  }
  return { ok: true };
}
