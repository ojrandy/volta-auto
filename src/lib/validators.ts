import { z } from "zod";

/** Product configurator: ADD TO CART and GET MY LOCAL COUPON both save this as a QUOTE Submission. */
export const configurationSchema = z.object({
  intent: z.enum(["add-to-cart", "coupon"]),
  slug: z.string().min(1).max(200),
  quantity: z.number().int().min(1).max(20),
  /** group key -> selected choice labels; re-validated against the product on the server */
  selection: z.record(z.string(), z.array(z.string().max(300)).max(40)),
  salesperson: z.string().max(120).optional(),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}$/)
    .optional()
    .or(z.literal("")),
  name: z.string().trim().min(1, "Enter your name").max(120),
  email: z.email("Enter a valid email").max(200),
  phone: z.string().trim().max(40).optional(),
});
export type ConfigurationInput = z.infer<typeof configurationSchema>;

export const zipSchema = z.string().trim().regex(/^\d{5}$/, "Enter a 5-digit ZIP code");
export const coordsSchema = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

/* ---------- public forms (V1·6): contact, quote, finance, appointment, registration ---------- */
const text = (label: string, max = 120) => z.string().trim().min(1, `Enter ${label}`).max(max);
const optional = (max = 200) => z.string().trim().max(max).optional().default("");
const phone = z.string().trim().min(7, "Enter a valid phone number").max(40).regex(/^[\d\s().+-]+$/, "Enter a valid phone number");
const email = z.email("Enter a valid email").max(200);
const zip = z.string().trim().regex(/^\d{5}$/, "Enter a 5-digit ZIP code");
const message = (required: boolean) => (required ? z.string().trim().min(1, "Enter a message") : z.string().trim()).pipe(z.string().max(4000, "Message is too long"));

const person = { firstName: text("your first name", 80), lastName: text("your last name", 80), email, phone };

/** `website` is the honeypot: real visitors never see it, bots fill it. */
const honeypot = { website: z.string().max(500).optional().default("") };

export const contactSchema = z.object({ ...person, message: message(true), ...honeypot });
export const quoteSchema = z.object({ ...person, zip, interest: optional(200), message: message(false), ...honeypot });
export const financeSchema = z.object({
  ...person,
  zip,
  credit: z.enum(["good", "fair", "bad", "none"], "Choose a credit range"),
  interest: optional(200),
  message: message(false),
  ...honeypot,
});
export const appointmentSchema = z.object({
  ...person,
  location: text("a preferred location (city or ZIP)", 120),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  time: z.enum(["morning", "afternoon", "evening"], "Choose a time of day"),
  message: message(false),
  ...honeypot,
});
export const registrationSchema = z.object({
  ...person,
  model: text("your cart model", 120),
  serial: text("the serial number", 80),
  purchaseDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the purchase date"),
  dealer: optional(120),
  ...honeypot,
});
