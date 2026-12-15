"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Img } from "@/lib/catalog-types";

/** Large slider with arrows + a scrolling thumbnail strip (live W5: ~40 thumbs). */
export function ProductGallery({ images, name }: { images: Img[]; name: string }) {
  const [i, setI] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  if (images.length === 0) return null;
  const go = (n: number) => {
    const next = (n + images.length) % images.length;
    setI(next);
    strip.current?.children[next]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };
  const arrow =
    "absolute top-1/2 flex size-[26px] -translate-y-1/2 items-center justify-center rounded-full border border-brand-blue bg-paper text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";
  return (
    <div aria-roledescription="carousel" aria-label={`${name} photos`}>
      <div className="relative aspect-[4/3] w-full">
        <Image
          key={images[i].url}
          src={images[i].url}
          alt={images[i].alt || `${name} golf cart photo ${i + 1}`}
          fill
          priority={i === 0}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="object-contain"
        />
        {images.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(i - 1)} className={`${arrow} left-0`}>
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(i + 1)} className={`${arrow} right-0`}>
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <ul ref={strip} className="mt-2 flex gap-[6px] overflow-x-auto pb-2">
          {images.map((img, n) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => go(n)}
                aria-label={`Show photo ${n + 1}`}
                aria-current={n === i}
                className={`block w-[66px] focus-visible:outline-2 focus-visible:outline-brand-blue ${n === i ? "" : "opacity-60 grayscale"}`}
              >
                <Image src={img.url} alt="" width={66} height={50} sizes="66px" className="h-[50px] w-[66px] object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
