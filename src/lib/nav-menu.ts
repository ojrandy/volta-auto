import "server-only";
import { getShopCards, type ShopCardData } from "./shop";
import { findCategory } from "./shop-categories";
import { SHOP_PICKS } from "./shop-picks";
import type { MenuColumn, MenuProduct, NavItem } from "./site-nav";

/** Hand picks first, topped up with the best remaining listings that have a photo and a price. */
function top(cards: ShopCardData[], category: string, count: number): MenuProduct[] {
  const picks = SHOP_PICKS[category] ?? [];
  const rank = (p: ShopCardData) => (picks.includes(p.slug) ? picks.indexOf(p.slug) : picks.length + (p.featured ? 0 : 1));
  return cards
    .filter((p) => p.category === category && p.image && p.price != null)
    .sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date))
    .slice(0, count)
    .map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.image as string }));
}

function column(cards: ShopCardData[], slug: string, count: number, heading?: string): MenuColumn {
  const c = findCategory(slug)!;
  const products = top(cards, slug, count);
  return { heading, products, note: products.length ? undefined : c.blurb, viewAll: { label: `View all ${c.name}`, href: `/shop/${slug}/` } };
}

const category = (cards: ShopCardData[], slug: string, label: string): NavItem => ({ label, href: `/shop/${slug}/`, columns: [column(cards, slug, 4)] });

export async function getNav(): Promise<NavItem[]> {
  const cards = await getShopCards();
  return [
    { label: "Home", href: "/" },
    {
      label: "Golf Carts",
      href: "/shop-all/",
      columns: [
        {
          heading: "Seats",
          links: [
            { label: "2 – 4 Seater Golf Carts", href: "/2-4-seater-golf-carts/" },
            { label: "6 Seater Golf Carts", href: "/6-seater-golf-carts/" },
          ],
          viewAll: { label: "Shop All", href: "/shop-all/" },
        },
        {
          heading: "Series",
          links: [
            { label: "Performance (Most Popular)", href: "/performance-series/" },
            { label: "Cloud (Most Features)", href: "/cloud-series/" },
            { label: "Vision (Golfing)", href: "/vision-series/" },
            { label: "Beast (Hunting)", href: "/compare-beast-carts/" },
            { label: "Specialty Carts", href: "/specialty-carts/" },
          ],
        },
        {
          heading: "Shop Inventory",
          links: [
            {
              label: "New Cart Inventory",
              href: "/new-inventory-golf-carts/",
            },
            { label: "Pre Owned / Used Cart Inventory", href: "/pre-owned-inventory-golf-carts/" },
            { label: "New & Used Listings", href: "/shop/golf-carts/" },
            { label: "Compare Golf Carts", href: "/compare-carts/" },
          ],
          viewAll: { label: "All inventory", href: "/inventory-golf-carts/" },
        },
      ],
    },
    category(cards, "electric-bikes", "E-Bikes"),
    category(cards, "dirt-bikes", "Dirt Bikes"),
    category(cards, "banshees", "Banshees"),
    category(cards, "atvs-utvs", "ATVs & UTVs"),
    category(cards, "mini-bikes-go-karts", "Go-Karts"),
    category(cards, "scooters", "Scooters"),
    category(cards, "cars", "Cars"),
    {
      label: "Parts",
      href: "/shop/golf-cart-parts/",
      columns: [
        column(cards, "golf-cart-parts", 3, "Golf Cart Parts"),
        column(cards, "car-parts", 3, "Car Parts"),
        column(cards, "powersports-parts", 3, "Powersports Parts"),
      ],
    },
    {
      label: "Accessories",
      href: "/golf-cart-accessories/",
      columns: [
        {
          links: ["Baskets", "Batteries", "Covers", "Cup Holders", "Mounts", "Tires", "Windshields"].map((n) => ({
            label: `Golf Cart ${n}`,
            href: `/${n.toLowerCase().replace(" ", "")}/`,
          })),
          viewAll: { label: "All accessories", href: "/golf-cart-accessories/" },
        },
      ],
    },
  ];
}
