"use client";

import { SITE_NAME } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { addWithAnimation, unavailable, useLiveAvailability } from "@/components/cart/add-to-cart";
import { useCouponsActive } from "@/components/site/coupon-gate";
import { Lock, Pointer } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { unitPricing, type Availability } from "@/lib/order-shared";
import { money, optionsTotal, visibleGroups, type OptionGroup, type PriceInfo, type Selection } from "@/lib/catalog-types";
import { findStoreByCoords, findStoreByZip, submitConfiguration, type StoreResult } from "@/server/actions/configuration";

type Props = {
  slug: string;
  name: string;
  isCart: boolean;
  price: PriceInfo;
  options: OptionGroup[];
  rating: number | null;
  reviewCount: number | null;
  infoSheetUrl: string | null;
  image: string | null;
  oneOff: boolean;
  availability: Availability;
};

const pillBase =
  "inline-flex items-center justify-center gap-2 rounded-full border border-paper bg-pill px-6 font-bold text-paper uppercase shadow-[0_4px_10px_rgba(0,0,0,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";
const label = "font-price text-[11px] leading-[1.2] font-semibold tracking-[0.18em] uppercase text-label-muted";

type Intent = "coupon";

export function Configurator({ slug, name, isCart, price, options, rating, reviewCount, infoSheetUrl, image, oneOff, availability: cached }: Props) {
  const availability = useLiveAvailability(slug, cached, oneOff);
  const [sel, setSel] = useState<Selection>({});
  const [qty, setQty] = useState(1);
  const [salesperson, setSalesperson] = useState("");
  const [zip, setZip] = useState("");
  const [zipError, setZipError] = useState("");
  const [store, setStore] = useState<Extract<StoreResult, { ok: true }>["store"] | null>(null);
  const [locating, startLocate] = useTransition();
  const [intent, setIntent] = useState<Intent | null>(null);
  const [cartError, setCartError] = useState("");
  const [adding, setAdding] = useState(false);

  const couponsOn = useCouponsActive();
  const hasCoupon = couponsOn && price.hasCoupon;
  // After the offers end, the fine print keeps financing and drops the coupon sentences.
  const legal = couponsOn ? price.legal : price.legal?.replace(/\s*Coupon redeemable.*?Valid through 12\/31\./, "");
  const groups = visibleGroups(options, sel);
  const extras = optionsTotal(options, sel);
  const add = (n: number | null) => (n == null ? null : n + extras);

  const choose = (g: OptionGroup, choiceLabel: string) =>
    setSel((s) => {
      const cur = s[g.key] ?? [];
      if (g.type === "checkbox") return { ...s, [g.key]: cur.includes(choiceLabel) ? cur.filter((l) => l !== choiceLabel) : [...cur, choiceLabel] };
      return { ...s, [g.key]: [choiceLabel] };
    });

  const applyStore = (r: StoreResult) => {
    if (r.ok) {
      setStore(r.store);
      setZipError("");
    } else setZipError(r.error);
  };
  const findZip = () => startLocate(async () => applyStore(await findStoreByZip(zip)));
  const useLocation = () => {
    if (!navigator.geolocation) return setZipError("Location is not available in this browser.");
    navigator.geolocation.getCurrentPosition(
      (p) => startLocate(async () => applyStore(await findStoreByCoords(p.coords.latitude, p.coords.longitude))),
      () => setZipError("Location permission was denied. Enter your ZIP code instead."),
    );
  };

  const gone = unavailable(availability);
  const pricing = unitPricing(price, extras, couponsOn);

  const addToCart = async (button: HTMLElement) => {
    const missing = groups.find((g) => g.required && g.type !== "select" && (sel[g.key] ?? []).length === 0);
    if (missing) return setCartError(`Choose "${missing.label}" first.`);
    if (!pricing) return;
    setCartError("");
    setAdding(true);
    const summary = groups.flatMap((g) => sel[g.key] ?? []);
    const key = `${slug}|${JSON.stringify(Object.entries(sel).filter(([, v]) => v.length).sort(([a], [b]) => a.localeCompare(b)))}|${salesperson}`;
    await addWithAnimation({ key, slug, name, image, unitPrice: pricing.unit - pricing.discount, quantity: oneOff ? 1 : qty, oneOff, selection: sel, salesperson: salesperson || undefined, summary }, button);
    setAdding(false);
  };

  const stars = rating != null ? "★★★★★" : "";

  return (
    <div className="lg:sticky lg:top-[100px] lg:self-start">
      <div className="rounded-[2px] border border-option-border/60 p-5 md:p-6">
        <h1 className="text-2xl leading-9 font-bold">{name}</h1>
        {rating != null && (
          <p className="mt-1 flex items-center gap-2 text-xs text-label-muted">
            <span aria-hidden className="text-[11px] tracking-[2px] text-ink">{stars}</span>
            <span>
              {rating} · {reviewCount} reviews
            </span>
          </p>
        )}
        {couponsOn && price.promoLabel && (
          <p className={`mt-4 border-t border-option-border/60 pt-4 ${label} text-clearance-green`}>
            {price.promoLabel}
            {price.promoEnds ? ` · ENDS ${price.promoEnds}` : ""}
          </p>
        )}
        {price.msrp != null && (
          <>
            <p className={`mt-4 ${label}`}>MSRP</p>
            <p className="font-price text-[40px] leading-[44px] font-medium text-price-muted line-through">{money(price.msrp)}</p>
          </>
        )}
        {price.price != null && (
          <>
            {price.save != null && <p className={`mt-3 ${label}`}>Factory price · save {money(price.save)}</p>}
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-price text-[48px] leading-[52px] font-semibold text-price-ink" data-testid="total">
                {money(add(price.price))}
              </span>
              {price.monthly != null && <span className="font-price text-xs text-label-muted">= ${price.monthly}/mo · 0% for 60 months*</span>}
            </p>
          </>
        )}
        {price.cash != null && (
          <p className="mt-3 flex items-baseline justify-between border-t border-option-border/60 pt-3">
            <span className={label}>Pay in full{price.payInFullSave != null ? ` · save ${money(price.payInFullSave)} more` : ""}</span>
            <span className="font-price text-2xl leading-[27px] font-semibold text-price-ink" data-testid="total-cash">
              {money(add(price.cash))}
            </span>
          </p>
        )}

        {hasCoupon && (
          <section aria-label="Local store coupon" className="mt-4 border border-coupon-green/50 bg-paper p-3">
            <p className="flex justify-between font-price text-[11px] font-semibold tracking-[0.14em] text-coupon-green uppercase">
              <span>Local store coupon · {money(price.couponValue)} value</span>
              {price.promoEnds && <span>Expires {price.promoEnds}</span>}
            </p>
            <div className="mt-3 border border-option-border/60 p-2">
              <p className={label}>Nearest factory store</p>
              {store ? (
                <p className="mt-1 text-[13px]">
                  <Link href={store.url} className="font-semibold underline">
                    {store.name}, {store.state}
                  </Link>{" "}
                  <button type="button" onClick={() => setStore(null)} className="text-[11px] text-label-muted underline">
                    Change
                  </button>
                </p>
              ) : (
                <>
                  <p className="mt-1 text-[13px] font-semibold">Find your nearest store</p>
                  <form
                    className="mt-2 flex items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      findZip();
                    }}
                  >
                    <input
                      value={zip}
                      onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      aria-label="ZIP code"
                      placeholder="Enter ZIP code"
                      className="h-[31px] w-[120px] border border-option-border px-2 font-price text-[11px] focus-visible:outline-2 focus-visible:outline-brand-blue"
                    />
                    <button type="submit" disabled={locating} className="h-[31px] w-[60px] bg-ink font-price text-[11px] font-semibold tracking-[0.14em] text-paper uppercase disabled:opacity-60">
                      Find
                    </button>
                    <button type="button" onClick={useLocation} className="text-[11px] text-label-muted underline">
                      Use my location
                    </button>
                  </form>
                  {zipError && <p role="alert" className="mt-1 text-[11px] text-destructive">{zipError}</p>}
                </>
              )}
            </div>
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div>
                <p className={label}>{money(price.couponValue)} off</p>
                <p className="font-price text-[26px] leading-7 font-semibold text-coupon-green" data-testid="total-coupon">
                  {money(add(price.couponPrice))}
                </p>
                <p className="text-[10px] text-label-muted">Your final price</p>
              </div>
              <span className="text-[11px] text-label-muted">OR</span>
              <div>
                <p className={label}>Free owner&apos;s package</p>
                <p className="text-[11px] text-label-muted underline">See what&apos;s included</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] font-semibold text-coupon-green">✓ Coupon applied automatically when you add to cart.</p>
          </section>
        )}

        {isCart && (
          <>
            {couponsOn && (
              <button
                type="button"
                onClick={() => setIntent("coupon")}
                className="mt-4 h-[46px] w-full bg-ink font-price text-xs font-semibold tracking-[0.18em] text-paper uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                Get my local coupon{price.couponValue ? ` — ${money(price.couponValue)} value` : ""}
              </button>
            )}
            <Link
              href="/financing/"
              className="mt-2 flex h-[46px] w-full flex-col items-center justify-center bg-charcoal font-price text-paper uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              <span className="text-xs font-semibold tracking-[0.18em]">Finance now</span>
              <span className="text-[10px] normal-case">In-House Financing · 100% Approval Rate</span>
            </Link>
            {legal && <p className="mt-3 text-[10px] leading-[14px] text-label-muted">{legal}</p>}
          </>
        )}
      </div>

      {isCart && (
        <>
          <div className="mt-4 flex h-[40px] items-center justify-center gap-2 bg-promo-btn-inner font-price text-xs font-semibold text-paper">
            <Lock aria-hidden className="size-3" /> Secure Checkout
            <span className="ml-1 flex gap-1 text-[8px] font-bold">
              {["VISA", "MC", "AMEX", "DISC"].map((c) => (
                <span key={c} className="rounded-[2px] bg-paper px-1 py-px text-ink">{c}</span>
              ))}
            </span>
          </div>
          {infoSheetUrl && (
            <a href={infoSheetUrl} target="_blank" rel="noopener" className={`${pillBase} mt-4 min-h-[48px] w-full text-[13px]`}>
              Download info sheet <Pointer aria-hidden className="size-4" />
            </a>
          )}
        </>
      )}

      {options.length > 0 && (
        <>
          <p className="mt-6 text-lg leading-[27px] font-bold">Select your options to customize.</p>
          <div className="mt-1">
            {groups.map((g) => (
              <OptionField key={g.key} g={g} selected={sel[g.key] ?? []} onChoose={(l) => choose(g, l)} salesperson={salesperson} onSalesperson={setSalesperson} />
            ))}
          </div>
        </>
      )}

      <div className="mt-6 flex items-center gap-4">
        {pricing ? (
          <>
            {!oneOff && (
              <input
                type="number"
                min={1}
                max={20}
                value={qty}
                onChange={(e) => setQty(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                aria-label={`${name} quantity`}
                className="h-10 w-12 text-center text-sm focus-visible:outline-2 focus-visible:outline-brand-blue"
              />
            )}
            <button type="button" disabled={Boolean(gone) || adding} onClick={(e) => addToCart(e.currentTarget)} className={`${pillBase} min-h-[48px] text-[13px] transition-transform active:scale-95 disabled:opacity-60`}>
              {gone ?? "Add to cart"} <Pointer aria-hidden className="size-4" />
            </button>
          </>
        ) : (
          <Link href="/contact-us/" className={`${pillBase} min-h-[48px] text-[13px]`}>
            Ask for a quote <Pointer aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      {cartError && <p role="alert" className="mt-2 text-sm text-destructive">{cartError}</p>}
      {pricing && !gone && <p className="mt-2 text-xs text-label-muted">Pay-in-full price {money(pricing.unit - pricing.discount)}. You pay nothing until we confirm availability and delivery.</p>}
      <p className="mt-4 text-sm text-label-muted">Contact a retailer</p>
      <Link href="/locations/" className={`${pillBase} mt-2 min-h-[48px] text-[13px]`}>
        Find a retailer <Pointer aria-hidden className="size-4" />
      </Link>

      <Dialog open={intent !== null} onOpenChange={(o) => !o && setIntent(null)}>
        {intent && (
          <ConfirmDialog
            key={intent}
            intent={intent}
            slug={slug}
            name={name}
            qty={qty}
            sel={sel}
            salesperson={salesperson}
            zip={zip}
            total={add(price.price)}
            coupon={hasCoupon && price.couponPrice != null ? { value: price.couponValue, total: price.couponPrice + extras } : null}
            onDone={() => setIntent(null)}
          />
        )}
      </Dialog>
    </div>
  );
}

function OptionField({ g, selected, onChoose, salesperson, onSalesperson }: { g: OptionGroup; selected: string[]; onChoose: (l: string) => void; salesperson: string; onSalesperson: (v: string) => void }) {
  const legend = (
    <legend className="mt-5 mb-2 text-base leading-6 font-medium">
      {g.required && <span aria-hidden className="mr-2 text-brand-blue">*</span>}
      {g.label}
    </legend>
  );
  if (g.type === "select") {
    return (
      <div className="mt-5">
        <label htmlFor={`opt-${g.key}`} className="mb-2 block text-base leading-6 font-medium">{g.label}</label>
        <select
          id={`opt-${g.key}`}
          value={salesperson}
          onChange={(e) => onSalesperson(e.target.value)}
          className="h-[66px] w-full border border-option-border bg-paper px-4 text-base focus-visible:outline-2 focus-visible:outline-brand-blue"
        >
          <option value="">{g.label}</option>
          {g.choices.map((c) => (
            <option key={c.label}>{c.label}</option>
          ))}
        </select>
      </div>
    );
  }
  if (g.type === "swatch") {
    return (
      <fieldset>
        {legend}
        <div className="grid grid-cols-5 gap-x-3 gap-y-4 px-2 py-2">
          {g.choices.map((c) => (
            <label key={c.label} title={c.label} className="relative block cursor-pointer">
              <input type="radio" name={g.key} checked={selected[0] === c.label} onChange={() => onChoose(c.label)} className="peer sr-only" />
              <span className="sr-only">{c.label}</span>
              {c.swatch ? (
                <Image src={c.swatch} alt="" width={64} height={64} className="size-[64px] rounded-full object-cover peer-checked:ring-2 peer-checked:ring-ink peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-blue" />
              ) : (
                <span className="block size-[64px] rounded-full bg-menu-bg peer-checked:ring-2 peer-checked:ring-ink" />
              )}
            </label>
          ))}
        </div>
        {selected[0] && <p className="text-xs text-label-muted">{selected[0]}</p>}
      </fieldset>
    );
  }
  return (
    <fieldset>
      {legend}
      <div className="flex flex-col gap-3">
        {g.choices.map((c) => {
          const on = selected.includes(c.label);
          return (
            <label
              key={c.label}
              className={`flex min-h-[66px] cursor-pointer items-center border px-6 py-3 text-base leading-6 font-medium has-focus-visible:outline-2 has-focus-visible:outline-brand-blue ${on ? "border-ink bg-menu-bg" : "border-option-border"}`}
            >
              <input type={g.type === "checkbox" ? "checkbox" : "radio"} name={g.key} checked={on} onChange={() => onChoose(c.label)} className="sr-only" />
              {c.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ConfirmDialog({ intent, slug, name, qty, sel, salesperson, zip, total, coupon: applied, onDone }: { intent: Intent; slug: string; name: string; qty: number; sel: Selection; salesperson: string; zip: string; total: number | null; coupon: { value: number | null; total: number } | null; onDone: () => void }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const coupon = intent === "coupon";

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{done ? "Thank you!" : coupon ? "Get my local coupon" : "Add to cart"}</DialogTitle>
        <DialogDescription>
          {done
            ? `We saved your configuration and a ${SITE_NAME} team member will contact you shortly.`
            : `Tell us how to reach you and we will send your ${name} configuration${total != null ? ` (${money(total)})` : ""} to your local store.`}
        </DialogDescription>
      </DialogHeader>
      {applied && (
        <p className="border border-coupon-green/50 p-3 text-sm font-semibold text-coupon-green">
          ✓ {money(applied.value)} coupon applied: {money(applied.total)} pay-in-full price
        </p>
      )}
      {done ? (
        <button type="button" onClick={onDone} className={`${pillBase} min-h-[44px]`}>
          Close
        </button>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            start(async () => {
              const r = await submitConfiguration({
                intent,
                slug,
                quantity: qty,
                selection: sel,
                salesperson: salesperson || undefined,
                zip: zip.length === 5 ? zip : undefined,
                name: String(f.get("name") ?? ""),
                email: String(f.get("email") ?? ""),
                phone: String(f.get("phone") ?? "") || undefined,
                website: String(f.get("website") ?? ""),
              });
              if (r.ok) setDone(true);
              else {
                setError(r.error);
                setFields(r.fields ?? {});
              }
            });
          }}
        >
          {(["name", "email", "phone"] as const).map((k) => (
            <label key={k} className="grid gap-1 text-sm font-medium">
              {k === "name" ? "Name" : k === "email" ? "Email" : "Phone (optional)"}
              <input
                name={k}
                type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
                autoComplete={k === "phone" ? "tel" : k}
                required={k !== "phone"}
                aria-invalid={Boolean(fields[k])}
                className="h-10 border border-option-border px-3 font-normal focus-visible:outline-2 focus-visible:outline-brand-blue"
              />
              {fields[k] && <span role="alert" className="text-xs text-destructive">{fields[k]}</span>}
            </label>
          ))}
          {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={pending} className={`${pillBase} min-h-[48px] disabled:opacity-60`}>
            {pending ? "Sending…" : coupon ? "Get my coupon" : "Add to cart"}
          </button>
        </form>
      )}
    </DialogContent>
  );
}
