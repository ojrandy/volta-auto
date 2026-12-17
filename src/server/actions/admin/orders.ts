"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { HOLD_HOURS } from "@/lib/order-shared";
import { confirmOrderSchema, moveOrderSchema, orderNoteSchema, reviewProofSchema } from "@/lib/order-validators";
import { failed, invalid, pick, saved } from "@/server/admin-form";
import { requireAdmin } from "@/server/admin";
import { mailCustomer } from "@/server/orders";

/** A refusal whose message is safe to show the admin. */
class Refused extends Error {}
const explain = (e: unknown, values?: Record<string, string>) => failed(e instanceof Refused ? e.message : "Could not save the change.", values);

/** Product pages read availability live (see liveAvailability), so only the admin views refresh. */
function expire(id: string) {
  revalidatePath("/admin/orders/");
  revalidatePath(`/admin/orders/${id}/`);
}

const oneOffItems = (tx: Prisma.TransactionClient, orderId: string) => tx.orderItem.findMany({ where: { orderId, oneOff: true }, select: { productId: true, name: true } });

async function setAvailability(tx: Prisma.TransactionClient, orderId: string, availability: "AVAILABLE" | "SOLD") {
  const ids = (await oneOffItems(tx, orderId)).flatMap((i) => (i.productId ? [i.productId] : []));
  await tx.product.updateMany({ where: { id: { in: ids } }, data: { availability } });
}

/** NEW -> AWAITING_PAYMENT: reserve single units, set delivery fee, amount due and method. Can be repeated until money arrives. */
export async function confirmOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(confirmOrderSchema, formData);
  const parsed = confirmOrderSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const d = parsed.data;
  let order;
  try {
    order = await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: d.id } });
      if (!current || !(current.status === "NEW" || (current.status === "AWAITING_PAYMENT" && current.amountPaid === 0))) throw new Refused("This order can no longer be changed.");
      const method = await tx.paymentMethod.findFirst({ where: { id: d.paymentMethodId, enabled: true } });
      if (!method) throw new Refused("Switch that payment method on first (Payments).");
      const total = current.subtotal - current.discount + d.deliveryFee;
      if (d.depositDue < 1 || d.depositDue > total) throw new Refused(`Amount due now must be between $1 and $${total}.`);

      if (current.status === "NEW") {
        for (const item of await oneOffItems(tx, d.id)) {
          const got = item.productId ? await tx.product.updateMany({ where: { id: item.productId, availability: "AVAILABLE" }, data: { availability: "RESERVED" } }) : { count: 0 };
          if (got.count === 0) throw new Refused(`${item.name} is already reserved or sold. Cancel this order or contact the customer.`);
        }
      }
      return tx.order.update({
        where: { id: d.id, status: current.status },
        data: { status: "AWAITING_PAYMENT", deliveryFee: d.deliveryFee, total, depositDue: d.depositDue, paymentMethodId: method.id, message: d.message, holdUntil: new Date(Date.now() + HOLD_HOURS * 3_600_000) },
      });
    });
  } catch (e) {
    return explain(e, raw);
  }
  const sent = await mailCustomer(order, "payment details ready", `Your order is confirmed. Total: $${order.total}. Amount due now: $${order.depositDue}. The payment details are on your order page. Your order is held for ${HOLD_HOURS} hours.`);
  expire(d.id);
  return saved(sent ? "Confirmed. The customer was emailed." : "Confirmed. No email was sent: copy the customer link and send it yourself.");
}

export async function reviewProof(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(reviewProofSchema, formData);
  const parsed = reviewProofSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const d = parsed.data;
  const approve = d.decision === "approve";
  const amount = Number(d.amountReceived);
  if (approve && !d.checked) return failed("Check your bank or wallet first, then tick the box. A receipt alone is not proof of payment.", raw);
  if (approve && (!Number.isInteger(amount) || amount < 1)) return failed("Enter the amount that arrived.", raw);
  if (!approve && !d.reason) return failed("Tell the customer why the receipt is rejected.", raw);

  let order;
  try {
    order = await db.$transaction(async (tx) => {
      const claimed = await tx.paymentProof.updateMany({
        where: { id: d.proofId, orderId: d.id, status: "PENDING" },
        data: approve ? { status: "APPROVED", amountReceived: amount } : { status: "REJECTED", rejectReason: d.reason },
      });
      if (claimed.count === 0) throw new Refused("This receipt was already reviewed.");
      const current = await tx.order.findUniqueOrThrow({ where: { id: d.id } });
      if (current.status !== "PROOF_SUBMITTED") throw new Refused("This order is not waiting for a review.");
      const amountPaid = current.amountPaid + (approve ? amount : 0);
      const status = amountPaid >= current.total ? "PAID" : amountPaid >= current.depositDue ? "DEPOSIT_PAID" : "AWAITING_PAYMENT";
      if (status === "PAID") await setAvailability(tx, d.id, "SOLD");
      return tx.order.update({ where: { id: d.id }, data: { status, amountPaid, holdUntil: status === "AWAITING_PAYMENT" ? new Date(Date.now() + HOLD_HOURS * 3_600_000) : null } });
    });
  } catch (e) {
    return explain(e, raw);
  }
  await mailCustomer(
    order,
    approve ? "payment confirmed" : "receipt not accepted",
    approve ? `We received $${amount}. ${order.total > order.amountPaid ? `Balance remaining: $${order.total - order.amountPaid}.` : "Your order is paid in full."}` : `We could not accept your receipt: ${d.reason}\nYou can upload another one on your order page.`,
  );
  expire(d.id);
  return saved(approve ? "Payment recorded." : "Receipt rejected.");
}

const MOVE_MAIL = {
  DISPATCHED: ["on its way", "Your order has been dispatched."],
  DELIVERED: ["delivered", "Your order was delivered. Thank you."],
  CANCELLED: ["cancelled", "Your order was cancelled. If you already paid, reply to this email about your refund."],
} as const;

export async function moveOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = pick(moveOrderSchema, formData);
  const parsed = moveOrderSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const { id, to, override } = parsed.data;
  let order;
  try {
    order = await db.$transaction(async (tx) => {
      const current = await tx.order.findUniqueOrThrow({ where: { id } });
      const s = current.status;
      if (to === "DISPATCHED" && !(s === "PAID" || (s === "DEPOSIT_PAID" && override))) throw new Refused(s === "DEPOSIT_PAID" ? "A balance is still due. Tick the box to dispatch anyway." : "The order is not paid yet.");
      if (to === "DELIVERED" && s !== "DISPATCHED") throw new Refused("Dispatch the order first.");
      if (to === "CANCELLED" && (s === "CANCELLED" || s === "DELIVERED")) throw new Refused("This order can no longer be cancelled.");
      if (to === "DISPATCHED") await setAvailability(tx, id, "SOLD");
      // Only a confirmed order holds its units; cancelling a NEW one must not free someone else's.
      if (to === "CANCELLED" && s !== "NEW") await setAvailability(tx, id, "AVAILABLE");
      return tx.order.update({ where: { id, status: s }, data: { status: to, holdUntil: null } });
    });
  } catch (e) {
    return explain(e, raw);
  }
  await mailCustomer(order, MOVE_MAIL[to][0], MOVE_MAIL[to][1]);
  expire(id);
  return saved("Order updated.");
}

export async function saveOrderNote(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = orderNoteSchema.safeParse(pick(orderNoteSchema, formData));
  if (!parsed.success) return failed("The note is too long.");
  await db.order.update({ where: { id: parsed.data.id }, data: { adminNote: parsed.data.adminNote } });
  revalidatePath(`/admin/orders/${parsed.data.id}/`);
  return saved();
}
