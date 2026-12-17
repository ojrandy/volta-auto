/** The multi-category shop. Safe to import anywhere (no server-only code). Photos: data/image-credits.json. */
export type ShopCategory = {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  hero: string;
  group: "vehicles" | "parts";
};

const img = (n: string) => `/images/shop/${n}.jpg`;

export const SHOP_CATEGORIES: ShopCategory[] = [
  { slug: "golf-carts", name: "Golf Carts", blurb: "New and used carts, lifted builds, limos and utility carts.", image: img("golf-carts"), hero: img("golf-carts"), group: "vehicles" },
  { slug: "electric-bikes", name: "Electric Bikes", blurb: "Sur-Ron, Talaria and E-Ride electric dirt bikes.", image: img("slide-electric"), hero: img("ebikes-hero"), group: "vehicles" },
  { slug: "banshees", name: "Banshees", blurb: "Two-stroke Yamaha Banshee sport quads.", image: img("banshees"), hero: img("shop-hero"), group: "vehicles" },
  { slug: "atvs-utvs", name: "ATVs & UTVs", blurb: "Sport quads, kids ATVs and side-by-sides.", image: img("atvs-utvs"), hero: img("shop-hero"), group: "vehicles" },
  { slug: "dirt-bikes", name: "Dirt Bikes", blurb: "Motocross and trail bikes for every level.", image: img("dirt-bikes"), hero: img("motorcycles-hero"), group: "vehicles" },
  { slug: "mini-bikes-go-karts", name: "Mini Bikes & Go-Karts", blurb: "Mini bikes, go-karts and mini jeeps.", image: img("mini-bikes-go-karts"), hero: img("shop-hero"), group: "vehicles" },
  { slug: "scooters", name: "Scooters", blurb: "City scooters for commuting, errands and weekend rides.", image: img("scooters"), hero: img("scooters-hero"), group: "vehicles" },
  { slug: "cars", name: "Cars", blurb: "Tell us which car you are looking for.", image: img("cars"), hero: img("cars-hero"), group: "vehicles" },
  { slug: "car-parts", name: "Car Parts", blurb: "Engines, interiors, wheels, brakes and body parts.", image: img("car-parts"), hero: img("cars-hero"), group: "parts" },
  { slug: "golf-cart-parts", name: "Golf Cart Parts", blurb: "Batteries, motors, seats, lights and more.", image: img("golf-cart-parts"), hero: img("golf-carts"), group: "parts" },
  { slug: "powersports-parts", name: "Powersports Parts", blurb: "OEM and performance parts for bikes and quads.", image: img("powersports-parts"), hero: img("motorcycles-hero"), group: "parts" },
];

export const findCategory = (slug: string) => SHOP_CATEGORIES.find((c) => c.slug === slug);
