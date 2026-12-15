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
