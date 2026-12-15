"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ModelCard } from "@/lib/listings";

/** /compare-carts/: "Add Model +" up to three, shown in a table below. */
export function ModelsCompare({ models }: { models: ModelCard[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : p.length < 3 ? [...p, name] : p));
  const chosen = models.filter((m) => picked.includes(m.name));
  return (
    <>
      <ul className="mx-auto grid max-w-[1200px] gap-6 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {models.map((m) => {
          const on = picked.includes(m.name);
          return (
            <li key={m.name} className="flex flex-col items-center border border-ink/15 p-4 text-center">
              <Image src={m.image} alt={m.alt || `${m.name} golf cart`} width={300} height={228} className="h-[150px] w-full object-contain" />
              <h2 className="mt-2 text-xl font-bold"><Link href={`/product/${m.slug}/`}>{m.name}</Link></h2>
              <p className="text-sm">Starting at {m.from}{m.to ? ` (${m.to})` : ""}</p>
              <p className="text-xs text-label-muted">Seats {m.seats || "—"} · {m.motor}</p>
              <button
                type="button"
                aria-pressed={on}
                disabled={!on && picked.length >= 3}
                onClick={() => toggle(m.name)}
                className="mt-3 min-h-[40px] rounded-full bg-pill px-6 text-sm font-bold text-paper uppercase disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {on ? "Remove model" : "Add model +"}
              </button>
            </li>
          );
        })}
      </ul>
      <section aria-live="polite" aria-label="Your comparison" className="mx-auto mt-10 max-w-[1000px] px-5">
        {chosen.length === 0 ? (
          <h3 className="text-center text-base font-bold">You have no comparison lists. Add products to the comparison.</h3>
        ) : (
          <table className="w-full border-collapse text-center text-sm">
            <thead>
              <tr className="bg-compare-navy text-paper">
                <th scope="col" className="p-2" />
                {chosen.map((m) => (
                  <th key={m.name} scope="col" className="p-2">{m.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Starting at", (m: ModelCard) => m.from ?? "—"],
                ["Seats", (m: ModelCard) => m.seats || "—"],
                ["Motor", (m: ModelCard) => m.motor || "—"],
              ].map(([label, f], i) => (
                <tr key={String(label)} className={i % 2 ? "bg-compare-row" : ""}>
                  <th scope="row" className="p-2 text-left">{String(label)}</th>
                  {chosen.map((m) => (
                    <td key={m.name} className="p-2">{(f as (m: ModelCard) => string)(m)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
