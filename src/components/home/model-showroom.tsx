import { ModelCard } from "./model-card";
import { getProducts } from "@/lib/catalog";
import { money } from "@/lib/catalog-types";
import type { Home } from "@/lib/home";

// Which gallery photos each card shows: the studio shot first, then three close-ups (positions in the product gallery).
const PHOTOS: Record<string, number[]> = {
  halo: [0, 13, 10, 14],
  w3: [0, 10, 12, 15],
  w5: [0, 33, 15, 31],
  w7: [0, 30, 11, 29],
  ff4: [0, 14, 6, 10],
  ff6: [0, 11, 7, 12],
};

/** The featured models as a two-column showroom (replaces six full-screen banners). */
export async function ModelShowroom({ models }: { models: Home["banners"] }) {
  const products = new Map((await getProducts()).map((p) => [p.slug, p]));
  return (
    <section aria-labelledby="models-heading" className="mx-auto mt-16 mb-14 max-w-[1280px] px-5 md:px-[38px] lg:px-0">
      <div data-reveal="" className="text-center">
        <h2 id="models-heading" className="text-[32px] leading-[1.2] font-bold md:text-[48px]">
          Meet the Models
        </h2>
        <p className="mt-3">Tap a thumbnail to look closer.</p>
      </div>
      <ul className="mt-10 grid gap-6 lg:grid-cols-2">
        {models.map((m) => {
          const p = products.get(m.slug);
          const photos = (PHOTOS[m.slug] ?? [0]).flatMap((i) => p?.images[i]?.url ?? []);
          return (
            <ModelCard
              key={m.slug}
              name={m.name}
              tagline={m.tagline}
              seats={m.slug === "ff6" ? "6 seater" : "4 seater"}
              price={p?.price.price ? money(p.price.price) : null}
              href={m.cta.href}
              cta={m.cta.text}
              photos={[...new Set(photos)]}
            />
          );
        })}
      </ul>
    </section>
  );
}
