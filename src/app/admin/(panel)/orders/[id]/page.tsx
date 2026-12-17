import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaField, FormShell, Section, SelectField, SwitchField, TextField } from "@/components/admin/form";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { countryName } from "@/lib/countries";
import { db } from "@/lib/db";
import { DEPOSIT_PERCENT, STATUS_LABEL } from "@/lib/order-shared";
import { SITE_URL } from "@/lib/brand";
import { confirmOrder, moveOrder, reviewProof, saveOrderNote } from "@/server/actions/admin/orders";
import { requireAdmin } from "@/server/admin";
import { orderPath } from "@/server/orders";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" });
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, proofs: { select: { id: true, status: true, contentType: true, amountClaimed: true, amountReceived: true, rejectReason: true, createdAt: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!order) notFound();
  const methods = await db.paymentMethod.findMany({ where: { OR: [{ enabled: true }, { id: order.paymentMethodId ?? "" }] }, orderBy: { sort: "asc" } });
  const pending = order.proofs.find((p) => p.status === "PENDING");
  const canConfirm = order.status === "NEW" || (order.status === "AWAITING_PAYMENT" && order.amountPaid === 0);
  const balance = order.total - order.amountPaid;
  const link = `${SITE_URL}${orderPath(order.id)}`;
  const defaultDeposit = Math.ceil(((order.subtotal - order.discount + order.deliveryFee) * DEPOSIT_PERCENT) / 100);
  const preferred = methods.find((m) => m.id === order.paymentMethodId);
  const dt = "grid grid-cols-[8rem_1fr] gap-2 text-sm";

  return (
    <>
      <PageHeader title={`Order ${order.number}`}>
        <Badge variant="info">{STATUS_LABEL[order.status]}</Badge>
        <Link href="/admin/orders/" className="text-sm text-primary underline-offset-4 hover:underline">All orders</Link>
      </PageHeader>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-4">
          <Section title="Items">
            <ul className="divide-y text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-2">
                  <span>
                    {i.quantity} × {i.slug ? <Link className="underline-offset-4 hover:underline" href={`/product/${i.slug}/`} target="_blank">{i.name}</Link> : i.name}
                    {i.oneOff && <Badge variant="neutral" className="ml-2">single unit</Badge>}
                    {(i.options as { group: string; choices: string[] }[]).map((o) => (
                      <span key={o.group} className="block text-xs text-muted-foreground">{o.group}: {o.choices.join(", ")}</span>
                    ))}
                  </span>
                  <span className="tabular-nums">{usd(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t pt-3 text-sm tabular-nums">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{usd(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt>Coupon</dt><dd>−{usd(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{order.status === "NEW" ? "not set" : usd(order.deliveryFee)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{usd(order.total)}</dd></div>
              <div className="flex justify-between"><dt>Paid</dt><dd>{usd(order.amountPaid)}</dd></div>
              <div className="flex justify-between"><dt>Balance</dt><dd>{usd(balance)}</dd></div>
            </dl>
          </Section>

          <Section title="Customer">
            <dl className="space-y-1">
              <div className={dt}><dt className="text-muted-foreground">Name</dt><dd>{order.name}</dd></div>
              <div className={dt}><dt className="text-muted-foreground">Email</dt><dd><a className="underline" href={`mailto:${order.email}`}>{order.email}</a></dd></div>
              <div className={dt}><dt className="text-muted-foreground">Phone</dt><dd><a className="underline" href={`tel:${order.phone}`}>{order.phone}</a></dd></div>
              <div className={dt}><dt className="text-muted-foreground">Country</dt><dd>{countryName(order.country)}</dd></div>
              <div className={dt}><dt className="text-muted-foreground">{order.fulfilment === "PICKUP" ? "Pickup" : "Address"}</dt><dd className="whitespace-pre-wrap">{order.address || "Customer will pick up"}</dd></div>
              <div className={dt}><dt className="text-muted-foreground">Wants to pay by</dt><dd>{order.preferredMethod}</dd></div>
              {order.customerNote && <div className={dt}><dt className="text-muted-foreground">Note</dt><dd className="whitespace-pre-wrap">{order.customerNote}</dd></div>}
              <div className={dt}><dt className="text-muted-foreground">Terms</dt><dd>Accepted {fmt.format(order.termsAcceptedAt)} (version {order.termsVersion})</dd></div>
              <div className={dt}><dt className="text-muted-foreground">Customer link</dt><dd className="break-all text-xs">{link}</dd></div>
            </dl>
          </Section>

          <Section title="Receipts">
            {order.proofs.length === 0 && <p className="text-sm text-muted-foreground">No receipt uploaded yet.</p>}
            {order.proofs.map((p) => (
              <div key={p.id} className="space-y-3 border-b pb-4 last:border-0 last:pb-0">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  {fmt.format(p.createdAt)} · customer says {usd(p.amountClaimed)}
                  <Badge variant={p.status === "APPROVED" ? "success" : p.status === "REJECTED" ? "destructive" : "warning"}>{p.status.toLowerCase()}</Badge>
                  {p.amountReceived != null && <span>received {usd(p.amountReceived)}</span>}
                  {p.rejectReason && <span className="text-muted-foreground">({p.rejectReason})</span>}
                </p>
                {p.contentType === "application/pdf" ? (
                  <a className="text-sm underline" href={`/admin/orders/proof/${p.id}/`} target="_blank">Open PDF receipt</a>
                ) : (
                  <a href={`/admin/orders/proof/${p.id}/`} target="_blank">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private, admin-only file served by a route */}
                    <img src={`/admin/orders/proof/${p.id}/`} alt="Customer receipt" className="max-h-96 rounded border" />
                  </a>
                )}
              </div>
            ))}
          </Section>
        </div>

        <div className="space-y-4">
          {canConfirm && (
            <Section title={order.status === "NEW" ? "1. Confirm and send payment details" : "Change payment details"}>
              <FormShell action={confirmOrder} submit={order.status === "NEW" ? "Confirm order" : "Update"}>
                <input type="hidden" name="id" value={order.id} />
                <TextField name="deliveryFee" label="Delivery fee (whole dollars)" type="number" min={0} step={1} defaultValue={order.deliveryFee} required hint={order.fulfilment === "PICKUP" ? "Customer picks up: leave 0." : "Priced for this order."} />
                <TextField name="depositDue" label="Amount due now" type="number" min={1} step={1} defaultValue={order.depositDue || defaultDeposit} required hint={`Full total, or a deposit (${DEPOSIT_PERCENT}% suggested). Check the total after the delivery fee.`} />
                <SelectField name="paymentMethodId" label="Payment method" defaultValue={order.paymentMethodId ?? ""} options={[{ value: "", label: "Choose…" }, ...methods.map((m) => ({ value: m.id, label: m.name }))]} hint={preferred ? undefined : `Customer asked for: ${order.preferredMethod}. Add or enable a method under Payments.`} />
                <AreaField name="message" label="Message to the customer (optional)" defaultValue={order.message} rows={3} />
              </FormShell>
            </Section>
          )}

          {pending && (
            <Section title="Check the receipt">
              <FormShell action={reviewProof} submit="Approve payment">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="proofId" value={pending.id} />
                <input type="hidden" name="decision" value="approve" />
                <TextField name="amountReceived" label="Amount that arrived (whole dollars)" type="number" min={1} step={1} defaultValue={pending.amountClaimed} />
                <SwitchField name="checked" label="I checked my bank or wallet and the money is there" hint="A screenshot is easy to fake. Only approve what you can see in the account." />
              </FormShell>
              <FormShell action={reviewProof} submit="Reject receipt">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="proofId" value={pending.id} />
                <input type="hidden" name="decision" value="reject" />
                <TextField name="reason" label="Reason shown to the customer" />
              </FormShell>
            </Section>
          )}

          {(order.status === "PAID" || order.status === "DEPOSIT_PAID") && (
            <Section title="Dispatch">
              <FormShell action={moveOrder} submit="Mark dispatched">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="to" value="DISPATCHED" />
                {order.status === "DEPOSIT_PAID" && <SwitchField name="override" label={`Dispatch with ${usd(balance)} still unpaid`} />}
              </FormShell>
            </Section>
          )}
          {order.status === "DISPATCHED" && (
            <Section title="Delivery">
              <FormShell action={moveOrder} submit="Mark delivered">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="to" value="DELIVERED" />
              </FormShell>
            </Section>
          )}
          {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
            <Section title="Cancel order">
              <FormShell action={moveOrder} submit="Cancel order">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="to" value="CANCELLED" />
                <p className="text-sm text-muted-foreground">Releases any reserved unit. Refunds are made by hand outside the site.</p>
              </FormShell>
            </Section>
          )}

          <Section title="Internal note">
            <FormShell action={saveOrderNote}>
              <input type="hidden" name="id" value={order.id} />
              <AreaField name="adminNote" label="Only staff see this" defaultValue={order.adminNote} rows={3} />
            </FormShell>
          </Section>
        </div>
      </div>
    </>
  );
}
