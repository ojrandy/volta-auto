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
  /** honeypot: real visitors leave it empty */
  website: z.string().max(500).optional(),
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

/* ---------- admin dashboard (V1·7) ---------- */
const slug = z.string().trim().toLowerCase().min(1, "Enter a slug").max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only").refine((s) => s !== "new", "Choose another slug");
const locationSlug = z.string().trim().toLowerCase().max(160).regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "Use state/city, e.g. arkansas/fort-smith");
/** Empty string -> null, otherwise a whole number (prices are whole dollars). */
const wholeNumber = (max = 1_000_000) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number("Enter a whole number").int("Enter a whole number").min(0).max(max).nullable());
const decimal = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number("Enter a number").min(min).max(max).nullable());
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());
const blank = (max: number) => z.string().trim().max(max).transform((s) => (s === "" ? null : s));
/** Our own media or an uploaded Blob file; never a data: or javascript: URL. */
const mediaUrl = z.string().trim().max(500).regex(/^(\/media\/|https:\/\/)/, "Use an uploaded image");
const json = <T extends z.ZodType>(schema: T) =>
  z.string().transform((s, ctx) => {
    try {
      return JSON.parse(s) as unknown;
    } catch {
      ctx.addIssue({ code: "custom", message: "Could not read this field, reload the page and try again" });
      return z.NEVER;
    }
  }).pipe(schema);

export const loginSchema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export const leadFilterSchema = z.object({
  type: z.enum(["CONTACT", "QUOTE", "FINANCE", "APPOINTMENT", "REGISTRATION"]).optional().catch(undefined),
  status: z.enum(["NEW", "CONTACTED", "CLOSED", "SPAM"]).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export const leadUpdateSchema = z.object({
  id: z.string().min(1).max(40),
  status: z.enum(["NEW", "CONTACTED", "CLOSED", "SPAM"]),
  note: z.string().trim().max(4000).transform((s) => (s === "" ? null : s)),
});

const optionChoice = z.looseObject({
  label: z.string().trim().min(1, "Every choice needs a label").max(200),
  priceDelta: z.number().int().min(-100_000).max(100_000),
  swatchImage: z.string().trim().max(500).nullable().optional(),
  previewImage: z.string().trim().max(500).nullable().optional(),
});
const optionGroup = z.looseObject({
  label: z.string().trim().min(1, "Every option group needs a label").max(200),
  type: z.enum(["radio", "checkbox", "text"]),
  required: z.boolean(),
  choices: z.array(optionChoice).max(80),
});
export const productSchema = z.object({
  id: z.string().max(40).optional().default(""),
  name: z.string().trim().min(1, "Enter a name").max(160),
  slug: slug.optional(),
  categoryId: z.string().min(1, "Choose a category").max(40),
  brand: z.string().trim().min(1).max(80),
  seats: wholeNumber(12),
  fuel: z.enum(["", "electric", "gas"]).transform((s) => (s === "" ? null : s)),
  condition: z.enum(["New", "Pre-Owned"]),
  msrp: wholeNumber(),
  factoryPrice: wholeNumber(),
  cashPrice: wholeNumber(),
  couponValue: wholeNumber(),
  couponPrice: wholeNumber(),
  monthly: wholeNumber(),
  cardLine1: blank(120),
  cardLine2: blank(120),
  tagline: blank(160),
  description: z.string().trim().max(50_000),
  published: checkbox,
  oneOff: checkbox,
  availability: z.enum(["AVAILABLE", "RESERVED", "SOLD"]),
  images: json(z.array(z.object({ url: mediaUrl, alt: z.string().trim().max(300) })).max(100)),
  options: json(z.array(optionGroup).max(40)),
});

export const postSchema = z.object({
  id: z.string().max(40).optional().default(""),
  title: z.string().trim().min(1, "Enter a title").max(200),
  slug,
  excerpt: blank(600),
  category: blank(80),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  cover: z.union([mediaUrl, z.literal("")]).transform((s) => (s === "" ? null : s)),
  body: z.string().trim().min(1, "Write the post").max(200_000),
  published: checkbox,
});

export const pageSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().trim().min(1, "Enter a title").max(200),
  seoTitle: blank(200),
  seoDesc: blank(400),
  body: z.string().trim().max(500_000),
});

const hoursLines = z
  .string()
  .max(1000)
  .transform((s, ctx) => {
    const out: Record<string, string> = {};
    for (const line of s.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const i = line.indexOf(":");
      if (i < 1 || i === line.length - 1) {
        ctx.addIssue({ code: "custom", message: `Write each line as "monday: 10:00 am - 6:00 pm" (${line.slice(0, 30)})` });
        return z.NEVER;
      }
      out[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
    }
    return out;
  });
export const locationSchema = z.object({
  id: z.string().max(40).optional().default(""),
  slug: locationSlug.optional(),
  name: z.string().trim().min(1, "Enter a name").max(160),
  state: z.string().trim().length(2, "Two-letter state, e.g. AR").toUpperCase(),
  city: z.string().trim().min(1, "Enter a city").max(120),
  address: z.string().trim().min(1, "Enter an address").max(300),
  zip: z.union([zip, z.literal("")]).transform((s) => (s === "" ? null : s)),
  phone: blank(40),
  email: z.union([email, z.literal("")]).transform((s) => (s === "" ? null : s)),
  hours: hoursLines,
  lat: decimal(-90, 90),
  lng: decimal(-180, 180),
  active: checkbox,
});

const href = z.string().trim().max(300).regex(/^(\/|https?:\/\/)/, "Start with / or https://");
const optionalUrl = z.union([z.literal(""), z.url().max(300)]);
export const settingsSchema = z.object({
  announcementEnabled: checkbox,
  announcementTitle: z.string().trim().max(120),
  announcementOffer: z.string().trim().max(120),
  announcementButton: z.string().trim().max(60),
  announcementHref: href,
  phoneSales: z.string().trim().max(40),
  phoneSupport: z.string().trim().max(40),
  hours: z.string().trim().max(300),
  notifyEmail: z.union([z.literal(""), z.string().max(400).refine((s) => s.split(",").every((e) => z.email().safeParse(e.trim()).success), "Enter valid email addresses, separated by commas")]),
  legal: z.string().trim().max(4000),
  facebook: optionalUrl,
  instagram: optionalUrl,
  youtube: optionalUrl,
  x: optionalUrl,
});
