import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityView } from "@/components/locations/city-view";
import { StateView } from "@/components/locations/state-view";
import { getCities, getStates } from "@/lib/content";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://golfcarts.com";

/**
 * One catch-all for every live /locations/... depth: /locations/<state>/, /locations/<state>/<city>/,
 * plus the live oddities /locations/north-charleston/ and /locations/new-york/albany-ny/latham-ny/.
 */
async function resolve(path: string[]) {
  const slug = path.join("/");
  const [states, cities] = await Promise.all([getStates(), getCities()]);
  const city = cities.find((c) => c.slug === slug);
  if (city) return { kind: "city" as const, city, stateExists: states.some((s) => s.slug === city.stateSlug) };
  const state = states.find((s) => s.slug === slug);
  if (state) return { kind: "state" as const, state, cities: cities.filter((c) => c.slug.startsWith(`${state.slug}/`)) };
  return null;
}

export async function generateStaticParams() {
  const [states, cities] = await Promise.all([getStates(), getCities()]);
  return [...states.map((s) => s.slug), ...cities.map((c) => c.slug)].map((s) => ({ path: s.split("/") }));
}

export async function generateMetadata({ params }: PageProps<"/locations/[...path]">): Promise<Metadata> {
  const { path } = await params;
  const r = await resolve(path);
  if (!r) return {};
  const [title, description] = r.kind === "city" ? [r.city.seoTitle, r.city.seoDescription] : [r.state.seoTitle, r.state.seoDescription];
  return { title, description: description || undefined, alternates: { canonical: `/locations/${path.join("/")}/` } };
}

export default async function LocationPage({ params }: PageProps<"/locations/[...path]">) {
  const { path } = await params;
  const r = await resolve(path);
  if (!r) notFound();
  return r.kind === "city" ? <CityView city={r.city} stateExists={r.stateExists} site={SITE} /> : <StateView state={r.state} cities={r.cities} />;
}
