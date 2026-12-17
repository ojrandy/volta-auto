import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { db } from "@/lib/db";
import { confirm } from "@/server/mail";

/** The order page link is the customer's only credential: an HMAC of the order id, nothing stored. */
function token(id: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`order:${id}`).digest("base64url");
}

export const orderPath = (id: string) => `/order/${id}/${token(id)}/`;

export function validToken(id: string, given: string): boolean {
  const a = Buffer.from(token(id));
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Plain status email to the customer; a failure never undoes the database write. */
export async function mailCustomer(order: { id: string; number: string; name: string; email: string }, subject: string, body: string) {
  return confirm(
    order.email,
    `${SITE_NAME} order ${order.number}: ${subject}`,
    `Hi ${order.name},\n\n${body}\n\nYour order page: ${SITE_URL}${orderPath(order.id)}\n\n${SITE_NAME}`,
  );
}

export async function blockedCountries(): Promise<string[]> {
  const row = await db.setting.findUnique({ where: { key: "blockedCountries" } });
  return Array.isArray(row?.value) ? (row.value as string[]) : [];
}
