/** Zod schemas for orders and payment methods (docs/10). */
import { z } from "zod";

const blank = (max: number) => z.string().trim().max(max).transform((s) => (s === "" ? null : s));
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());

export const cartLineSchema = z.object({
  slug: z.string().min(1).max(200),
  quantity: z.number().int().min(1).max(20),
  /** group key -> selected choice labels; re-checked against the product on the server */
  selection: z.record(z.string(), z.array(z.string().max(300)).max(40)),
  salesperson: z.string().max(120).optional(),
});

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(120),
    email: z.email("Enter a valid email").max(200),
    phone: z.string().trim().min(7, "Enter a valid phone number").max(40).regex(/^[\d\s().+-]+$/, "Enter a valid phone number"),
    country: z.string().length(2, "Choose a country"),
    address: z.string().trim().max(600),
    fulfilment: z.enum(["DELIVERY", "PICKUP"]),
    method: z.string().min(1, "Choose a payment method").max(80),
    otherMethod: z.string().trim().max(120).optional(),
    note: z.string().trim().max(2000).optional(),
    terms: z.literal(true, "Accept the terms to place your order"),
    website: z.string().max(500).optional(),
    lines: z.array(cartLineSchema).min(1, "Your cart is empty").max(30),
  })
  .superRefine((d, ctx) => {
    if (d.fulfilment === "DELIVERY" && d.address.length < 8) ctx.addIssue({ code: "custom", path: ["address"], message: "Enter the full delivery address" });
    if (d.method === "other" && !d.otherMethod) ctx.addIssue({ code: "custom", path: ["otherMethod"], message: "Tell us how you would like to pay" });
  });

const dollars = z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number("Enter a whole number").int("Enter a whole number").min(0).max(10_000_000));
const orderId = z.string().min(1).max(40);

export const confirmOrderSchema = z.object({ id: orderId, deliveryFee: dollars, depositDue: dollars, paymentMethodId: z.string().min(1, "Choose a payment method").max(80), message: blank(2000) });
export const reviewProofSchema = z.object({ id: orderId, proofId: orderId, decision: z.enum(["approve", "reject"]), amountReceived: z.string().max(12).optional().default(""), reason: z.string().trim().max(500).optional().default("").transform((s) => (s === "" ? null : s)), checked: checkbox });
export const moveOrderSchema = z.object({ id: orderId, to: z.enum(["DISPATCHED", "DELIVERED", "CANCELLED"]), override: checkbox });
export const orderNoteSchema = z.object({ id: orderId, adminNote: blank(4000) });

const countryList = z.string().max(2000).transform((s, ctx) => {
  const codes = s.toUpperCase().split(/[\s,;]+/).filter(Boolean);
  const bad = codes.find((c) => !/^[A-Z]{2}$/.test(c));
  if (bad) {
    ctx.addIssue({ code: "custom", message: `Use two-letter country codes, e.g. US, GB, CM (${bad.slice(0, 20)})` });
    return z.NEVER;
  }
  return [...new Set(codes)];
});

export const paymentMethodSchema = z.object({ id: z.string().min(1).max(80), enabled: checkbox, details: z.string().trim().max(3000), countries: countryList });
export const newMethodSchema = z.object({ name: z.string().trim().min(2, "Enter a name").max(60) });
export const blockedSchema = z.object({ blocked: countryList });
