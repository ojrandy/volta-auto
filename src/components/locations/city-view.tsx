import { SITE_NAME } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import { Pill } from "@/components/home/pill";
import type { City } from "@/lib/content";
import { clean } from "@/lib/sanitize";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const SCHEMA_DAY = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };

function to24(t: string) {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (!m) return null;
  const h = (Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

export function cityJsonLd(c: City, site: string) {
  const lines = c.addressLines.length ? c.addressLines : [c.address];
  const street = lines.slice(0, -1).join(", ") || lines[0];
  const spec = DAYS.flatMap((d) => {
    const [o, cl] = (c.hours[d] ?? "").split("-").map((s) => to24(s) ?? "");
    return o && cl ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: SCHEMA_DAY[d], opens: o, closes: cl }] : [];
  });
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${site}/locations/${c.slug}/`,
    name: c.name,
    url: `${site}/locations/${c.slug}/`,
    telephone: c.phoneHref.replace(/^tel:/, "") || undefined,
    image: c.image ? `${site}${c.image}` : undefined,
    address: { "@type": "PostalAddress", streetAddress: street, addressLocality: c.city, addressRegion: c.state, postalCode: c.zip, addressCountry: "US" },
    ...(c.lat != null && c.lng != null && { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } }),
    ...(spec.length > 0 && { openingHoursSpecification: spec }),
    parentOrganization: { "@type": "Organization", name: SITE_NAME, url: site },
  };
}

export function CityView({ city: c, stateExists, site }: { city: City; stateExists: boolean; site: string }) {
  const stateName = c.stateSlug.split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(cityJsonLd(c, site)).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-[105px]">
        <nav aria-label="Breadcrumb" className="pt-[40px] text-base text-brand-blue">
          <Link href="/shop-all/">Golf Carts</Link> » <Link href="/locations/">Locations</Link> »{" "}
          {stateExists && c.stateSlug && (
            <>
              <Link href={`/locations/${c.stateSlug}/`}>{stateName}</Link> »{" "}
            </>
          )}
          <span aria-current="page" className="text-ink">
            {c.city}, {c.state}
          </span>
        </nav>
        <p className="mt-1 text-base font-semibold tracking-[3px] text-brand-blue uppercase">Store Details</p>
        <h1 className="mt-6 max-w-[620px] text-[40px] leading-[1.25] font-bold">{c.h1}</h1>
        <address className="mt-8 text-base leading-6 not-italic text-brand-blue">
          {c.addressLines.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </address>
        {c.phone && (
          <a href={c.phoneHref} className="mt-6 block text-base text-brand-blue">
            {c.phone}
          </a>
        )}
        <h2 className="mt-8 text-base font-semibold tracking-[3px] text-brand-blue uppercase">Hours of Operation</h2>
        <dl className="mt-6 grid max-w-[300px] grid-cols-[130px_1fr] gap-y-0 text-base leading-6">
          {DAYS.map((d) => (
            <div key={d} className="contents">
              <dt className="capitalize">{d}</dt>
              <dd className="text-right font-semibold uppercase">{c.hours[d] ?? ""}</dd>
            </div>
          ))}
        </dl>
        <Link href="/request-appointment/" className="mt-12 flex h-[54px] max-w-[630px] items-center justify-center rounded-full bg-pill text-base font-bold text-paper">
          REQUEST APPOINTMENT
        </Link>
      </div>
      {c.image && (
        <div className="relative mt-14 h-[186px] max-w-[840px] md:h-[300px]">
          <Image src={c.image} alt={`Golf carts for sale in ${c.city}, ${c.state}`} fill sizes="(min-width: 840px) 840px, 100vw" className="object-cover" priority />
        </div>
      )}
      {c.about && (
        <div className="rich mx-auto mt-14 max-w-[1000px] px-5 pb-16 md:px-8" dangerouslySetInnerHTML={{ __html: clean(c.about) }} />
      )}
      <div className="mx-auto max-w-[1000px] px-5 pb-16 md:px-8">
        <Pill href="/locations/">ALL LOCATIONS</Pill>
      </div>
    </article>
  );
}
