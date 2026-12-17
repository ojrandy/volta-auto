"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cartTotal, clearCart, useCart, useHydrated } from "@/lib/cart";
import { money } from "@/lib/catalog-types";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { placeOrder } from "@/server/actions/orders";
import type { PaymentOption } from "@/server/payment-options";
import { CartLines } from "./cart-lines";

const input = "h-11 w-full border border-option-border bg-paper px-3 font-normal focus-visible:outline-2 focus-visible:outline-brand-blue";

export function CheckoutForm({ methods, blocked }: { methods: PaymentOption[]; blocked: string[] }) {
  const lines = useCart();
  const hydrated = useHydrated();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [country, setCountry] = useState("");
  const [method, setMethod] = useState("");
  const [fulfilment, setFulfilment] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [failure, setFailure] = useState({ text: "", cart: "" });
  const [fields, setFields] = useState<Record<string, string>>({});

  // An error belongs to the cart it was raised for: changing the cart clears it.
  const cartKey = lines.map((l) => `${l.slug}:${l.quantity}`).join("|");
  const error = failure.cart === cartKey ? failure.text : "";

  if (!hydrated) return <div className="h-96" />;
  if (lines.length === 0)
    return (
      <p className="py-10 text-center">
        Your cart is empty.{" "}
        <Link href="/shop/" className="font-semibold text-brand-blue underline">
          Continue shopping
        </Link>
      </p>
    );

  const countries = COUNTRY_CODES.filter((c) => !blocked.includes(c))
    .map((c) => ({ code: c, name: countryName(c) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const available = country ? methods.filter((m) => m.countries.length === 0 || m.countries.includes(country)) : [];
  const groups = [...new Set(available.map((m) => m.group))];

  const field = (name: string, label: string, control: React.ReactNode) => (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      {control}
      {fields[name] && (
        <span role="alert" className="text-xs text-destructive">
          {fields[name]}
        </span>
      )}
    </label>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
      <form
        className="grid content-start gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const get = (k: string) => String(f.get(k) ?? "");
          start(async () => {
            setFailure({ text: "", cart: "" });
            setFields({});
            const r = await placeOrder({
              name: get("name"),
              email: get("email"),
              phone: get("phone"),
              country,
              address: get("address"),
              fulfilment,
              method,
              otherMethod: get("otherMethod") || undefined,
              note: get("note") || undefined,
              terms: f.get("terms") === "on",
              website: get("website"),
              lines: lines.map((l) => ({ slug: l.slug, quantity: l.quantity, selection: l.selection, salesperson: l.salesperson })),
            });
            if (r.ok) {
              clearCart();
              router.push(r.url);
            } else {
              setFailure({ text: r.error, cart: cartKey });
              setFields(r.fields ?? {});
            }
          });
        }}
      >
        <h2 className="text-2xl font-bold">Your details</h2>
        {field("name", "Full name", <input name="name" autoComplete="name" required className={input} />)}
        <div className="grid gap-4 md:grid-cols-2">
          {field("email", "Email", <input name="email" type="email" autoComplete="email" required className={input} />)}
          {field("phone", "Phone (for delivery)", <input name="phone" type="tel" autoComplete="tel" required className={input} />)}
        </div>
        {field(
          "country",
          "Country",
          <select
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setMethod("");
            }}
            autoComplete="country"
            required
            className={input}
          >
            <option value="">Choose your country</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>,
        )}
        <fieldset className="flex flex-wrap gap-6 text-sm font-medium">
          <legend className="mb-2">How do you want to receive it?</legend>
          {(["DELIVERY", "PICKUP"] as const).map((v) => (
            <label key={v} className="flex items-center gap-2">
              <input type="radio" name="fulfilment" checked={fulfilment === v} onChange={() => setFulfilment(v)} />
              {v === "DELIVERY" ? "Delivery" : "I will pick it up"}
            </label>
          ))}
        </fieldset>
        {fulfilment === "DELIVERY" && field("address", "Delivery address", <textarea name="address" autoComplete="street-address" required rows={3} className={`${input} h-auto py-2`} />)}

        {field(
          "method",
          "Preferred payment method",
          <select value={method} onChange={(e) => setMethod(e.target.value)} required disabled={!country} className={`${input} disabled:opacity-60`}>
            <option value="">{country ? "Choose how you want to pay" : "Choose your country first"}</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {available
                  .filter((m) => m.group === g)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </optgroup>
            ))}
            <option value="other">Other (tell us)</option>
          </select>,
        )}
        {method === "other" && field("otherMethod", "How would you like to pay?", <input name="otherMethod" required className={input} />)}
        {field("note", "Note (optional)", <textarea name="note" rows={2} className={`${input} h-auto py-2`} />)}

        {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="terms" required className="mt-1 size-4" />
          <span>
            I accept the{" "}
            <Link href="/terms-of-use/" target="_blank" className="underline">
              terms and conditions
            </Link>{" "}
            and the{" "}
            <Link href="/returns-and-refunds/" target="_blank" className="underline">
              returns and refunds policy
            </Link>
            .
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className="min-h-[52px] rounded-full bg-pill px-8 font-bold text-paper uppercase disabled:opacity-60">
          {pending ? "Sending your order…" : "Place order"}
        </button>
        <p className="text-center text-xs text-label-muted">You do not pay now. We confirm availability and delivery cost first.</p>
      </form>

      <aside aria-label="Order summary" className="self-start border border-option-border/60 p-5 lg:sticky lg:top-[140px]">
        <h2 className="text-xl font-bold">Order summary</h2>
        <CartLines lines={lines} />
        <p className="flex justify-between border-t border-ink pt-3 text-lg font-bold">
          <span>Subtotal</span>
          <span>{money(cartTotal(lines))}</span>
        </p>
        <p className="mt-1 text-xs text-label-muted">Plus delivery. Prices in US dollars.</p>
      </aside>
    </div>
  );
}
