"use client";

import Image from "next/image";
import { useState } from "react";
import { Pill } from "./pill";

type Props = {
  name: string;
  tagline: string;
  seats: string;
  price: string | null;
  href: string;
  cta: string;
  /** first = studio shot on white; the rest are close-ups */
  photos: string[];
};

/** One model: a studio shot that the visitor can swap for close-ups by hovering or tapping the thumbnails. */
export function ModelCard({ name, tagline, seats, price, href, cta, photos }: Props) {
  const [active, setActive] = useState(0);
  return (
    <li data-reveal="" className="group flex flex-col overflow-clip rounded-[20px] border border-faq-rule bg-paper transition-shadow duration-300 hover:shadow-header">
      <div className="relative aspect-[4/3] overflow-clip bg-gradient-to-b from-outlet-bg to-faq-rule">
        <span aria-hidden className="absolute inset-x-0 top-2 text-center text-[88px] leading-none font-black tracking-tight text-ink/[0.07] uppercase select-none md:text-[128px]">
          {name}
        </span>
        {photos.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === active ? `${name} golf cart${i ? `, close-up ${i}` : ""}` : ""}
            fill
            sizes="(min-width: 1024px) 610px, 100vw"
            className={[
              "transition-[opacity,scale] duration-500 motion-reduce:transition-none",
              // multiply drops the white studio backdrop into the gradient behind it
              i === 0 ? "object-contain px-4 pt-10 pb-20 mix-blend-multiply group-hover:scale-105 motion-reduce:group-hover:scale-100" : "object-cover",
              i === active ? "opacity-100" : "opacity-0",
            ].join(" ")}
          />
        ))}
        <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-paper uppercase">{seats}</span>
        {photos.length > 1 && (
          <ul className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {photos.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  aria-label={i ? `Show ${name} close-up ${i}` : `Show the whole ${name}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className={`relative block h-11 w-14 overflow-clip rounded-lg border-2 bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${i === active ? "border-brand-blue" : "border-paper"}`}
                >
                  <Image src={src} alt="" fill sizes="56px" className={i ? "object-cover" : "object-contain"} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div>
          <h3 className="text-[32px] leading-none font-black uppercase">{name}</h3>
          <p className="mt-2 text-base leading-6 text-card-muted">{tagline}</p>
          {price && (
            <p className="mt-2 font-price text-lg font-bold">
              From {price}
            </p>
          )}
        </div>
        <Pill href={href} className="min-h-[52px] shrink-0 self-start md:self-center">
          {cta}
        </Pill>
      </div>
    </li>
  );
}
