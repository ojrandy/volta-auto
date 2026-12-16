import Link from "next/link";
import type { City, StatePage } from "@/lib/content";
import { clean } from "@/lib/sanitize";
import { LocationsMapLazy } from "./locations-map-lazy";

export function StateView({ state, cities }: { state: StatePage; cities: City[] }) {
  const stores = cities.filter((c) => c.lat != null && c.lng != null).map((c) => ({ slug: c.slug, city: c.city, state: c.state, address: c.address, phone: c.phone, lat: c.lat as number, lng: c.lng as number }));
  return (
    <article>
      <header className="px-5 pt-6 pb-4 text-center">
        <p className="text-base font-semibold tracking-[3px] text-brand-blue uppercase">Golf Cart</p>
        <h1 className="mx-auto mt-1 max-w-[1280px] text-[32px] leading-[1.2] font-bold md:text-[44px]">{state.name}</h1>
      </header>
      {stores.length > 0 && <LocationsMapLazy stores={stores} className="h-[200px] w-full md:h-[300px]" />}
      <div className="rich mx-auto max-w-[1140px] px-5 py-10 md:px-8" dangerouslySetInnerHTML={{ __html: clean(state.body) }} />
      {cities.length > 0 && (
        <section className="mx-auto max-w-[1140px] px-5 pb-16 md:px-8">
          <h2 className="text-[28px] font-bold">Our Stores in {state.name.replace(/^Golf Carts For Sale in /, "")}</h2>
          <ul className="mt-4 grid gap-3 text-lg text-brand-blue underline md:grid-cols-2">
            {cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/locations/${c.slug}/`}>{c.name || `${c.city}, ${c.state}`}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
