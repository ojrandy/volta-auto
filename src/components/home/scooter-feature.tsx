import Image from "next/image";
import { Bike, Leaf, MapPin } from "lucide-react";
import { Pill } from "@/components/home/pill";

const POINTS = [
  { icon: Bike, title: "Easy to ride", text: "Step-through frames and simple controls." },
  { icon: MapPin, title: "Park anywhere", text: "Built for tight streets and short trips." },
  { icon: Leaf, title: "Low running cost", text: "Light on fuel, light on upkeep." },
];

/** Home-page feature band for the scooter category: wide hero photo, two portrait tiles, three selling points. */
export function ScooterFeature() {
  return (
    <section aria-labelledby="scooters-heading" className="relative overflow-clip bg-footer-black py-14 text-paper lg:py-24">
      <p aria-hidden className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-[22vw] leading-none font-black tracking-tight whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1px_rgb(255_255_255/0.12)] lg:text-[240px]">
        SCOOTERS
      </p>
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 md:px-[38px] lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:px-0">
        <div data-reveal="" data-effect="zoom" className="relative">
          <div className="relative aspect-[4/3] overflow-clip rounded-[20px]">
            <Image src="/images/shop/scooters-hero.jpg" alt="Yellow vintage scooter parked on a quiet city street" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-promo-bar px-5 py-4 text-ink shadow-[0_8px_24px_rgba(0,0,0,0.35)] md:left-8">
            <span className="text-[34px] leading-none font-black">NEW</span>
            <span className="text-sm leading-4 font-bold uppercase">Scooter<br />category</span>
          </div>
        </div>

        <div className="pt-6 lg:pt-0">
          <div data-reveal="">
            <p className="text-sm font-semibold tracking-[0.2em] text-promo-bar uppercase">City rides</p>
            <h2 id="scooters-heading" className="mt-3 text-[34px] leading-[1.1] font-black uppercase md:text-[48px]">
              Scoot your way through town
            </h2>
            <p className="mt-4 max-w-[520px] text-paper/85">
              Classic and modern scooters for commuting, errands and weekend rides. Tell us what you need and we will find it.
            </p>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} data-reveal="" className="rounded-2xl border border-paper/15 p-4">
                <Icon aria-hidden className="size-6 text-promo-bar" />
                <p className="mt-3 font-bold">{title}</p>
                <p className="mt-1 text-sm leading-5 text-paper/70">{text}</p>
              </li>
            ))}
          </ul>

          <div data-reveal="" className="mt-8 flex flex-wrap items-center gap-6">
            <Pill href="/shop/scooters/" variant="outline" large className="min-h-[62px] w-[230px]">
              Shop scooters
            </Pill>
            <div className="flex -space-x-4">
              {[
                ["/images/shop/scooter-white.jpg", "White Vespa scooter in a courtyard"],
                ["/images/shop/scooters.jpg", "Black Vespa scooter on a hillside street"],
              ].map(([src, alt]) => (
                <Image key={src} src={src} alt={alt} width={72} height={72} className="size-[72px] rounded-full border-2 border-footer-black object-cover" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
