"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Compass, Search } from "lucide-react";
import { Pill } from "@/components/home/pill";
import type { MapStore } from "./locations-map";

// Client-only, lazy: the Leaflet chunk is fetched after hydration.
const LocationsMap = dynamic(() => import("./locations-map").then((m) => m.LocationsMap), {
  ssr: false,
  loading: () => <div className="size-full bg-outlet-bg" aria-hidden />,
});

export type FinderStore = MapStore & { zip: string; stateName: string; addressLines: string[]; phoneHref: string };

const km = (a: [number, number], b: [number, number]) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export function LocationsFinder({ stores }: { stores: FinderStore[] }) {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [here, setHere] = useState<[number, number] | null>(null);
  const [geoError, setGeoError] = useState("");

  const { list, note } = useMemo(() => {
    const q = submitted.trim().toLowerCase();
    let out = stores;
    let msg = "";
    if (q) {
      out = stores.filter((s) => s.zip.startsWith(q) || s.city.toLowerCase().includes(q) || s.state.toLowerCase() === q || s.stateName.toLowerCase().includes(q));
      if (out.length === 0 && /^\d{5}$/.test(q)) {
        // No store in that ZIP: closest ZIP numbers (same approximation as the product-page ZIP widget).
        out = [...stores].sort((a, b) => Math.abs(Number(a.zip) - Number(q)) - Math.abs(Number(b.zip) - Number(q))).slice(0, 5);
        msg = `No store in ${q}. Closest stores:`;
      } else if (out.length === 0) msg = "No stores match your search.";
    }
    if (here) out = [...out].sort((a, b) => km(here, [a.lat, a.lng]) - km(here, [b.lat, b.lng]));
    return { list: out, note: msg };
  }, [stores, submitted, here]);

  function locate() {
    setGeoError("");
    if (!navigator.geolocation) return setGeoError("Location is not available in this browser.");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setSubmitted("");
        setQuery("");
        setHere([p.coords.latitude, p.coords.longitude]);
      },
      () => setGeoError("We could not get your location. Search by ZIP, state or city instead."),
    );
  }

  return (
    <div className="lg:flex lg:h-[900px]">
      <div className="flex flex-col lg:w-[600px] lg:shrink-0">
        <div className="px-5 pt-[40px] pb-[30px] md:px-[75px] lg:px-[40px]">
          <nav aria-label="Breadcrumb" className="lg:px-[35px]">
            <Link href="/shop-all/">Golf Carts</Link> » <span aria-current="page">Locations</span>
          </nav>
          <h1 className="mt-[40px] text-[40px] leading-[1.2] font-bold lg:px-[48px] lg:text-[44px]">Golf Carts for Sale Near You.</h1>
          <form
            role="search"
            className="mt-[22px] flex items-center gap-3 lg:px-[48px]"
            onSubmit={(e) => {
              e.preventDefault();
              setHere(null);
              setSubmitted(query);
            }}
          >
            <label className="relative flex-1">
              <span className="sr-only">Search by ZIP, state or city</span>
              <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by Zip, State, or City"
                className="h-[38px] w-full rounded-full border border-ink pr-3 pl-9 text-sm focus-visible:outline-2 focus-visible:outline-brand-blue"
              />
            </label>
            <button type="submit" className="size-11 shrink-0 rounded-full bg-brand-blue font-semibold text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
              Go
            </button>
          </form>
          <button type="button" onClick={locate} className="mt-5 text-lg text-brand-blue underline lg:px-[48px]">
            Use my Current location
          </button>
          {geoError && (
            <p role="alert" className="mt-2 text-sm lg:px-[48px]">
              {geoError}
            </p>
          )}
        </div>
        <p className="px-5 pb-2 text-sm md:px-[75px] lg:px-[52px]" aria-live="polite">
          {note || `${list.length} ${list.length === 1 ? "store" : "stores"}${here ? ", nearest first" : ""}`}
        </p>
        <ul className="flex flex-col gap-5 bg-paper px-3 pb-8 lg:flex-1 lg:overflow-y-auto">
          {list.map((s) => (
            <li key={s.slug} className="flex flex-wrap items-start justify-between gap-4 rounded-[20px] p-[30px] pr-[40px] shadow-[0_4px_20px_rgba(0,0,0,0.12)]">
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-4 text-[30px] leading-[1.2] font-semibold">
                  <span aria-hidden className="size-8 shrink-0 rounded-full bg-ink" />
                  {s.city}, {s.state}
                </h2>
                <address className="mt-5 pl-12 text-lg leading-6 not-italic">
                  {s.addressLines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                {s.phone && (
                  <a href={s.phoneHref} className="mt-4 block pl-12 text-lg text-brand-blue">
                    {s.phone}
                  </a>
                )}
                <Pill href={`/locations/${s.slug}/`} className="mt-5 ml-12 !min-h-[54px]">
                  VIEW STORE PAGE
                </Pill>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-[90px] flex-col items-start gap-1 text-lg leading-6"
              >
                <Compass aria-hidden className="size-4" />
                Get Directions
              </a>
            </li>
          ))}
        </ul>
      </div>
      <LocationsMap stores={list} className="h-[420px] w-full lg:h-full lg:flex-1" />
    </div>
  );
}
