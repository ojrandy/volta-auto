"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/catalog-types";

export type CompareBike = {
  slug: string;
  name: string;
  group: string;
  price: number | null;
  image: string | null;
  specs: Record<string, string>;
};

/** Three dropdowns pick the bikes; rows nobody in the selection lists are left out. */
export function BikeCompare({ bikes, rows, defaults }: { bikes: CompareBike[]; rows: string[]; defaults: string[] }) {
  const [picked, setPicked] = useState(defaults);
  const chosen = picked.map((slug) => bikes.find((b) => b.slug === slug) ?? bikes[0]);
  const groups = [...new Set(bikes.map((b) => b.group))];
  const cell = "border border-faq-rule p-2 align-top md:p-3";

  return (
    <table className="w-full table-fixed border-collapse text-xs break-words md:text-sm">
      <caption className="sr-only">Side by side comparison of three bikes</caption>
      <thead>
        <tr>
          <td className={`${cell} w-[22%] md:w-[18%]`} />
          {chosen.map((b, i) => (
            <th key={i} scope="col" className={`${cell} font-normal`}>
              <select
                aria-label={`Bike ${i + 1}`}
                value={picked[i]}
                onChange={(e) => setPicked((s) => s.map((x, j) => (j === i ? e.target.value : x)))}
                className="h-10 w-full border border-option-border bg-paper px-1 text-xs focus-visible:outline-2 focus-visible:outline-brand-blue md:text-sm"
              >
                {groups.map((g) => (
                  <optgroup key={g} label={g}>
                    {bikes
                      .filter((o) => o.group === g)
                      .map((o) => (
                        <option key={o.slug} value={o.slug}>
                          {o.name}
                          {o.price != null ? ` – ${money(o.price)}` : ""}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
              {b.image && <Image src={b.image} alt={b.name} width={400} height={300} sizes="(min-width: 768px) 320px, 30vw" className="mt-3 aspect-[4/3] w-full object-cover" />}
              <Link href={`/product/${b.slug}/`} className="mt-2 block font-bold hover:text-brand-blue hover:underline">
                {b.name}
              </Link>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {["Price", "Type", ...rows.filter((r) => chosen.some((b) => b.specs[r]))].map((row) => (
          <tr key={row} className="even:bg-outlet-bg">
            <th scope="row" className={`${cell} text-left font-semibold`}>
              {row}
            </th>
            {chosen.map((b, i) => (
              <td key={i} className={cell}>
                {row === "Price" ? (b.price != null ? money(b.price) : "Call for price") : row === "Type" ? b.group : (b.specs[row] ?? <span className="text-card-muted">Not listed</span>)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
