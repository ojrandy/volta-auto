import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { HeroSlider } from "@/components/home/hero-slider";
import { ModelShowroom } from "@/components/home/model-showroom";
import { CategoryGrid } from "@/components/shop/category-grid";
import { FaqAccordion } from "@/components/home/faq-accordion";
import { Pill } from "@/components/home/pill";
import { ProductCard } from "@/components/home/product-card";
import { ScrollReveal } from "@/components/home/scroll-reveal";
import { SeriesTabs } from "@/components/home/series-tabs";
import { Showcase } from "@/components/home/showcase";
import { getHome, getTabs } from "@/lib/home";
import { getShopCards } from "@/lib/shop";
import { findCategory } from "@/lib/shop-categories";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHome();
  return { title: seo.title, description: seo.description, alternates: { canonical: "/" } };
}

const heroLine = "font-black uppercase text-paper";
// Side padding measured on the live site: 20 (390), 38 (768), container (1280) at lg.
const wrap = "mx-auto max-w-[1280px] px-5 md:px-[38px] lg:px-0";

const SLIDES = [
  {
    eyebrow: "Electric & dirt bikes",
    title: "Ride beyond the pavement",
    text: "Sur-Ron, Talaria and E-Ride electric bikes, plus motocross bikes for every level.",
    image: "/images/shop/slide-electric.jpg",
    focus: "object-[60%_center]",
    href: "/shop/electric-bikes/",
    cta: "Shop bikes",
  },
  {
    eyebrow: "Cars · Parts · Powersports",
    title: "Everything that moves",
    text: "Car parts, Banshees, ATVs, go-karts and golf carts, all in one place.",
    image: "/images/shop/slide-cars.jpg",
    focus: "object-[65%_center]",
    href: "/shop/",
    cta: "Shop all",
  },
];

// Home-page product bands, after the golf cart lineup. The picks are photos without third-party
// phone numbers or watermarks; a pick that is unpublished or removed simply drops out.
const SHOWCASES = [
  {
    category: "electric-bikes",
    title: "Electric Bikes",
    cta: "Shop e-bikes",
    picks: ["best-2024-sur-ron-light-bee-4", "best-2025-surron-lbx-8", "best-2024-surron-ultrabee", "best-2022-surron-lbx"],
  },
  {
    category: "dirt-bikes",
    title: "Dirt Bikes",
    cta: "Shop dirt bikes",
    picks: ["best-honda-crf-250-2018-dirt-bike", "best-kawasaki-kxf-250-2021-dirt-bike", "best-yamaha-yz-125-2019-dirt-bike", "ktm-sxf-250-2019-dirt-bike"],
  },
  {
    category: "banshees",
    title: "Banshees",
    cta: "Shop Banshees",
    picks: ["2006-yamaha-banshee-350", "best-2004-yamaha-banshee-350", "1995-yamaha-banshee-350", "2001-yamaha-banshee-350"],
  },
  {
    category: "atvs-utvs",
    title: "ATVs & UTVs",
    cta: "Shop ATVs",
    picks: ["2017-yamaha-yfz450rse", "2023-polaris-pro-xd-2000d", "2018-kawasaki-teryx4le-800-only-300-hours", "2019-yamaha-raptor700r"],
  },
  {
    category: "mini-bikes-go-karts",
    title: "Mini Bikes & Go-Karts",
    cta: "Shop go-karts",
    picks: ["best-trailmaster-blazer-200r-go-kart", "trailmaster-eagle-200xrs-buggy-go-kart", "deluxe-upgraded-mini-jeep-go-kart-series-2-dual-roll-bars", "gr-2-safari-series-3-125cc"],
  },
];

const PARTS_PICKS = [
  "ezgo-txt-doubletake-max-6-helix-rear-seat-kit-deluxe-clubhouse-cushions",
  "ex-ray-speedometer-kit-e-z-go-rxv-universal-mount",
  "genuine-oem-ford-king-ranch-leather-seats-center-console-bundle-f-150-2015-2020-super-duty",
  "yamaha-2018-2022-yz450f-seat-with-after-market-ribbed-seat-cover-br9-24710-c2-00",
];

export default async function Home() {
  const [home, tabs, shop] = await Promise.all([getHome(), getTabs(), getShopCards()]);
  const bySlug = new Map(shop.map((p) => [p.slug, p]));
  const pick = (slugs: string[]) => slugs.flatMap((s) => bySlug.get(s) ?? []);
  // One element per card, reused by every tab that lists it: React serializes a repeated element once, which keeps the page payload small.
  const cards = new Map<string, React.ReactNode>();
  const cardFor = (c: (typeof tabs)[number]["cards"][number]) => {
    const k = `${c.slug}|${c.name}`;
    if (!cards.has(k)) cards.set(k, <ProductCard {...c} />);
    return cards.get(k);
  };
  const cta = home.hero.cta.href.endsWith("/") ? home.hero.cta.href : `${home.hero.cta.href}/`;

  return (
    <>
      <ScrollReveal />
      {/* 1 · Hero slider: the original offer first, then the two multi-category slides */}
      <HeroSlider labels={["0% APR golf cart offer", ...SLIDES.map((x) => x.title)]}>
        <div className="relative flex h-full items-center">
          <div className="parallax-hero absolute inset-0">
            <div className="hero-zoom relative h-full w-full">
              <Image src={home.hero.image} alt="" fill priority sizes="100vw" className="object-cover" />
            </div>
          </div>
          <div className="hero-copy relative ml-10 w-[218px] md:ml-0 md:w-full md:max-w-[653px] md:p-10 md:pt-16 lg:ml-10 lg:pt-10 lg:pb-[62px]">
            <p className={`${heroLine} text-[32px] leading-[45px] md:mb-[35px] md:text-hero-1`}>60 Months 0% APR</p>
            <p className={`${heroLine} text-hero-2`}>For a limited time</p>
            <p className={`${heroLine} max-w-[262px] text-hero-2`}>90+ Stores Nationwide</p>
            <div className="mt-[60px]">
              <Pill href={cta} variant="outline" className="min-h-[62px] w-[200px]">
                {home.hero.cta.text}
              </Pill>
            </div>
          </div>
        </div>
        {SLIDES.map((x) => (
          <div key={x.title} className="relative flex h-full items-center">
            <div className="parallax-hero absolute inset-0">
              <div className="hero-zoom relative h-full w-full">
                <Image src={x.image} alt="" fill sizes="100vw" className={`object-cover ${x.focus}`} />
              </div>
            </div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/40 to-transparent" />
            <div className="hero-copy relative mx-auto w-full max-w-[1280px] px-10 text-paper">
              <p className="text-sm font-bold tracking-[0.2em] uppercase md:text-base">{x.eyebrow}</p>
              <p className="mt-3 max-w-[640px] text-[36px] leading-[1.1] font-black uppercase md:text-[56px] lg:text-[68px]">{x.title}</p>
              <p className="mt-4 max-w-[500px] text-base leading-6 md:text-xl md:leading-8">{x.text}</p>
              <div className="mt-8">
                <Pill href={x.href} large variant="outline" className="min-h-[62px] w-[230px]">
                  {x.cta}
                </Pill>
              </div>
            </div>
          </div>
        ))}
      </HeroSlider>

      {/* Shop by category */}
      <section aria-labelledby="categories-heading" className={`${wrap} pt-14`}>
        <h2 data-reveal="" id="categories-heading" className="mb-8 text-center text-[32px] leading-[1.2] font-bold md:text-[48px]">Shop Everything</h2>
        <CategoryGrid />
      </section>

      {/* 2 · Lineup */}
      <section aria-labelledby="lineup-heading" className="pt-14">
        <h1
          id="lineup-heading"
          className={`${wrap} text-center text-[38px] leading-[57px] font-bold md:text-[48px] md:leading-[72px] lg:text-h2 lg:leading-[90px]`}
        >
          {home.intro.heading}
        </h1>
        <p data-reveal="" className={`${wrap} mt-8 text-center`}>{home.intro.sub}</p>
        <ul className={`${wrap} mt-[52px] flex flex-col items-center gap-5 lg:flex-row lg:flex-wrap lg:justify-center`}>
          {home.pills.map((p) => (
            <li data-reveal="" key={p.text} className="w-full max-w-[318px] md:max-w-[221px]">
              <Pill href={p.href} className="w-full uppercase lg:min-h-[66px]">
                {p.text}
              </Pill>
            </li>
          ))}
        </ul>
        <SeriesTabs
          tabs={tabs.map((t) => ({
            label: t.tab,
            content: (
              <ul className="relative mx-auto grid max-w-[256px] grid-cols-1 md:max-w-[1100px] gap-y-[22px] md:w-[min(80vw,1100px)] md:gap-y-[35px] lg:gap-y-[41px] md:grid-cols-4 lg:-left-[7px]">
                {t.cards.map((c, i) => (
                  <Fragment key={`${c.slug}-${i}`}>{cardFor(c)}</Fragment>
                ))}
              </ul>
            ),
          }))}
        />
      </section>

      {/* Product bands for the rest of the shop */}
      <div className="mt-14">
        {SHOWCASES.map((x, i) => (
          <Showcase
            key={x.category}
            id={`${x.category}-heading`}
            title={x.title}
            text={findCategory(x.category)?.blurb ?? ""}
            href={`/shop/${x.category}/`}
            cta={x.cta}
            items={pick(x.picks)}
            tinted={i % 2 === 0}
          />
        ))}
        <Showcase id="parts-heading" title="Parts & Accessories" text="Golf cart, car and powersports parts." href="/shop/" cta="Shop parts" items={pick(PARTS_PICKS)} />
      </div>

      {/* 3 · Rebate + About */}
      <section className={`${wrap} mt-[60px] grid md:mt-[42px] lg:mt-[106px] gap-10 xl:grid-cols-[854px_1fr] xl:gap-0`}>
        <div data-reveal="" className="grid overflow-hidden rounded-[20px] bg-footer-black text-paper min-h-[369px] md:min-h-[428px] md:grid-cols-[338px_1fr] lg:min-h-[446px] lg:grid-cols-[427px_1fr]">
          <Image src="/media/home/rebate/cta-img.jpg" alt="" width={427} height={446} className="hidden h-full w-full object-cover md:block" />
          <div className="flex flex-col items-start justify-center p-10 text-left md:items-center md:text-center lg:pb-14">
            <p className="font-semibold uppercase">{home.rebate.eyebrow}</p>
            <h2 className="mt-5 text-[30px] leading-[33px] font-bold md:text-[32px] md:leading-[35px] lg:text-[40px] lg:leading-11">{home.rebate.heading}</h2>
            <Pill href="/coupon/" large variant="outline" className="mt-[54px] min-h-[74px] w-full max-w-[316px]">
              {home.rebate.cta.text}
            </Pill>
          </div>
        </div>
        <div data-reveal="" className="flex flex-col items-start text-left md:px-14 lg:px-0 xl:pt-[15px] xl:pl-[73px]">
          <h2 className="text-[17px] leading-5 font-semibold tracking-[0.12em] text-brand-blue uppercase">{home.about.heading}</h2>
          <Image src={home.about.badge} alt="Made in Tennessee" width={110} height={116} className="h-[116px] w-[110px]" />
          <p className="mt-[17px] md:max-w-[564px] lg:max-w-[284px]">{home.about.paragraph}</p>
          <Pill href={home.about.cta.href} className="mt-10 min-h-[62px] w-[259px]">
            {home.about.cta.text}
          </Pill>
        </div>
      </section>

      {/* 4 · Brand band */}
      <section aria-labelledby="brand-heading" className={`${wrap} mt-[70px] lg:mt-[51px]`}>
        <div className="grid items-center gap-8 overflow-clip rounded-[20px] bg-footer-black px-5 py-10 text-paper md:p-12 lg:grid-cols-[400px_1fr]">
          <div data-reveal="" className="text-center lg:text-left">
            <p className="text-sm font-semibold tracking-[0.12em] uppercase">Whisper Outdoor × Cart Nation</p>
            <h2 id="brand-heading" className="mt-4 text-[34px] leading-[1.15] font-bold md:text-[44px]">
              Built for every ride
            </h2>
            <p className="mt-4">Golf carts, e-bikes, powersports and parts from one team, with 90+ stores nationwide.</p>
            <Pill href="/shop/" large variant="outline" className="mt-8 min-h-[62px] w-[230px]">
              Shop all
            </Pill>
          </div>
          <div data-reveal="" data-effect="zoom">
            <Image src="/images/home/brand-lineup.png" alt="Lineup of Whisper golf carts" width={1600} height={819} sizes="(min-width: 1024px) 760px, 100vw" className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* 5 · Models */}
      <ModelShowroom models={home.banners} />

      {/* 6 · Outlet finder */}
      <section aria-labelledby="outlet-heading" className="mt-3 bg-outlet-bg pt-12 pb-12 [contain-intrinsic-size:auto_812px] [content-visibility:auto] lg:min-h-[520px] lg:[contain-intrinsic-size:auto_520px]">
        <div className={`${wrap} grid gap-10 xl:grid-cols-[640px_1fr]`}>
          <div data-reveal="">
            <p className="text-[17px] leading-5 font-semibold tracking-wide text-brand-blue uppercase">{home.outletFinder.eyebrow}</p>
            <h2 id="outlet-heading" className="mt-6 text-[34px] leading-[37px] font-bold md:text-[41px] md:leading-[45px] lg:text-[50px] lg:leading-[55px]">
              {home.outletFinder.heading}
            </h2>
            <p className="mt-4 max-w-[571px]">{home.outletFinder.text[2]}</p>
            <p className="mt-5 text-lg leading-7 text-card-muted">{home.outletFinder.text[3]}</p>
            <Pill href="/locations/" className="mt-4">{home.outletFinder.text[4]}</Pill>
          </div>
          <div data-reveal="" className="rounded-[14px] bg-footer-black p-5 text-paper md:mx-4 md:p-10 lg:mx-0 lg:mt-7 lg:w-[540px] lg:justify-self-end">
            <h3 className="text-center text-[26px] leading-[39px] font-bold md:text-[30px] md:leading-[45px]">{home.outletFinder.text[5]}</h3>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-8 py-4 lg:px-8">
              {home.outletFinder.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex min-h-[89px] items-center justify-center rounded-2xl border border-paper px-4 py-[31px] text-center text-base leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                  >
                    {l.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 7 · FAQ */}
      <section aria-labelledby="faq-heading" className="[contain-intrinsic-size:auto_1000px] [content-visibility:auto] mx-auto max-w-[1140px] px-7 pt-14 pb-[42px] md:px-12 lg:px-0">
        <h2 data-reveal="" id="faq-heading" className="mb-[25px] text-center text-4xl leading-[46px] font-extrabold lg:text-[40px] lg:leading-[50px]">FAQs</h2>
        <FaqAccordion items={home.faqs.map((f) => ({ question: f.question, answer: f.answerText }))} />
      </section>
      {/* 8 · Blue financing band and 9 · footer render in the site layout. */}
    </>
  );
}
