import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type PaymentOption = { id: string; name: string; group: string; countries: string[] };

/** Enabled methods for the checkout. Account details are deliberately not selected: they appear only on a confirmed order. */
export async function getCheckoutConfig(): Promise<{ methods: PaymentOption[]; blocked: string[] }> {
  "use cache";
  cacheTag("payment-methods");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const [methods, row] = await Promise.all([
      db.paymentMethod.findMany({ where: { enabled: true }, orderBy: { sort: "asc" }, select: { id: true, name: true, group: true, countries: true } }),
      db.setting.findUnique({ where: { key: "blockedCountries" } }),
    ]);
    return { methods, blocked: Array.isArray(row?.value) ? (row.value as string[]) : [] };
  } catch {
    return { methods: [], blocked: [] };
  }
}
