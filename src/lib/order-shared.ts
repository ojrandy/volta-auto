/** Order rules shared by the browser and the server (docs/10). No server-only imports here. */
import type { PriceInfo } from "./catalog-types";

export const TERMS_VERSION = "2026-12-16-draft";
export const DEPOSIT_PERCENT = 30;
export const HOLD_HOURS = 48;
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;

export const STATUS_LABEL = {
  NEW: "Order received",
  AWAITING_PAYMENT: "Awaiting payment",
  PROOF_SUBMITTED: "Receipt under review",
  DEPOSIT_PAID: "Deposit paid",
  PAID: "Paid",
  DISPATCHED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
} as const;

export type Availability = "AVAILABLE" | "RESERVED" | "SOLD";

/**
 * What one unit costs when paid by transfer: the pay-in-full price where the page shows one, else the listed price.
 * `discount` is the local store coupon while it runs. Null means "no price", so the item cannot be ordered.
 */
export function unitPricing(price: Pick<PriceInfo, "price" | "cash" | "couponPrice" | "hasCoupon">, extras: number, couponsOn: boolean) {
  const base = price.cash ?? price.price;
  if (base == null || base <= 0) return null;
  const discount = couponsOn && price.hasCoupon && price.couponPrice != null && price.couponPrice < base ? base - price.couponPrice : 0;
  return { unit: base + extras, discount };
}
