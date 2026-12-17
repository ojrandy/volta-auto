import type { Metadata } from "next";
import { BikeCompare, type CompareBike } from "@/components/catalog/bike-compare";
import { BIKE_SPECS, bikeSpecs } from "@/lib/bike-specs";
import { SITE_NAME } from "@/lib/brand";
import { getShopItems } from "@/lib/shop";

export const metadata: Metadata = {
  title: `Compare Sur-Ron and Dirt Bikes - ${SITE_NAME}`,
  description: "Compare Sur-Ron, Talaria and E-Ride electric bikes with dirt bikes side by side: price and listed specifications.",
  alternates: { canonical: "/compare-bikes/" },
};

const GROUPS: Record<string, string> = { "electric-bikes": "Electric bike", "dirt-bikes": "Dirt bike" };

export default async function Page() {
  const items = await getShopItems(Object.keys(GROUPS));
  const bikes: CompareBike[] = items.map((i) => ({ slug: i.slug, name: i.name, group: GROUPS[i.category], price: i.price, image: i.image, specs: bikeSpecs(i.body) }));
  // Start with two electric bikes and a dirt bike, preferring listings that have a spec table.
  const listed = [...bikes].sort((a, b) => Object.keys(b.specs).length - Object.keys(a.specs).length);
  const electric = listed.filter((b) => b.group === GROUPS["electric-bikes"]);
  const sur = electric.find((b) => /sur.?ron/i.test(b.name));
  const defaults = [sur, electric.find((b) => b !== sur), listed.find((b) => b.group === GROUPS["dirt-bikes"])].flatMap((b) => (b ? [b.slug] : []));

  return (
    <div className="mx-auto max-w-[1201px] px-3 py-10 md:px-8">
      <h1 className="text-center text-[32px] leading-[1.2] font-extrabold uppercase md:text-[48px]">Compare Bikes</h1>
      <p className="mt-3 mb-8 text-center text-base">Pick any three Sur-Ron, electric or dirt bikes. Specifications are as listed for each bike.</p>
      {bikes.length > 0 ? <BikeCompare bikes={bikes} rows={BIKE_SPECS.map((s) => s.label)} defaults={defaults} /> : <p className="text-center">No bikes are listed right now.</p>}
    </div>
  );
}
