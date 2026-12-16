import type { Metadata } from "next";
import { LocationsFinder, type FinderStore } from "@/components/locations/locations-finder";
import { getCities, locationsIndexSeo } from "@/lib/content";

export function generateMetadata(): Metadata {
  const s = locationsIndexSeo();
  return { title: s.title, description: s.description || undefined, alternates: { canonical: "/locations/" } };
}

const titleCase = (slug: string) => slug.split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

export default async function LocationsPage() {
  const stores: FinderStore[] = (await getCities())
    .filter((c) => c.lat != null && c.lng != null)
    .sort((a, b) => a.city.localeCompare(b.city))
    .map((c) => ({
      slug: c.slug,
      city: c.city,
      state: c.state,
      stateName: titleCase(c.stateSlug || c.slug),
      address: c.address,
      addressLines: c.addressLines,
      zip: c.zip,
      phone: c.phone,
      phoneHref: c.phoneHref,
      lat: c.lat as number,
      lng: c.lng as number,
    }));
  return <LocationsFinder stores={stores} />;
}
