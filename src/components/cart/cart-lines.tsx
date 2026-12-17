"use client";

import Image from "next/image";
import Link from "next/link";
import { removeLine, setQuantity, type CartLine } from "@/lib/cart";
import { money } from "@/lib/catalog-types";

/** The items in the cart, used by the drawer, the cart page and the checkout summary. */
export function CartLines({ lines, onNavigate }: { lines: CartLine[]; onNavigate?: () => void }) {
  return (
    <ul className="divide-y divide-option-border/60">
      {lines.map((l) => (
        <li key={l.key} className="flex gap-3 py-4">
          <div className="relative h-[72px] w-[96px] shrink-0 bg-menu-bg">{l.image && <Image src={l.image} alt="" fill sizes="96px" className="object-contain" />}</div>
          <div className="min-w-0 flex-1">
            <Link href={`/product/${l.slug}/`} onClick={onNavigate} className="font-semibold hover:underline">
              {l.name}
            </Link>
            {l.summary.length > 0 && <p className="mt-0.5 text-xs text-label-muted">{l.summary.join(" · ")}</p>}
            <div className="mt-2 flex items-center gap-3 text-sm">
              {!l.oneOff && (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={l.quantity}
                  onChange={(e) => setQuantity(l.key, Number(e.target.value) || 1)}
                  aria-label={`${l.name} quantity`}
                  className="h-8 w-14 border border-option-border text-center"
                />
              )}
              <button type="button" onClick={() => removeLine(l.key)} className="text-xs text-label-muted underline">
                Remove<span className="sr-only"> {l.name}</span>
              </button>
            </div>
          </div>
          <p className="shrink-0 font-semibold">{money(l.unitPrice * l.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
