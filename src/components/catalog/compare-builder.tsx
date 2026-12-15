"use client";

import { useState } from "react";
import type { ReactNode } from "react";

/** Three dropdowns pick which pre-rendered column shows in each slot (/compare-golf-carts/). No data fetching. */
export function CompareBuilder({ names, defaults, columns }: { names: string[]; defaults: string[]; columns: Record<string, ReactNode> }) {
  const [picked, setPicked] = useState(defaults);
  return (
    <div className="grid md:grid-cols-3">
      {picked.map((p, i) => (
        <div key={i}>
          <div className="flex bg-compare-navy">
            <select
              aria-label={`Cart ${i + 1}`}
              value={p}
              onChange={(e) => setPicked((s) => s.map((x, j) => (j === i ? e.target.value : x)))}
              className="m-0 h-[34px] w-[calc(100%-24px)] border-0 bg-paper px-2 text-xs focus-visible:outline-2 focus-visible:outline-brand-blue"
            >
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          {columns[p]}
        </div>
      ))}
    </div>
  );
}
