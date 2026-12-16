// Header / footer links. Labels and hrefs copied from the live site (docs/02, data/home.json), plus the multi-category shop.
import { SHOP_CATEGORIES } from "./shop-categories";

export type NavLink = { label: string; href: string };
export type NavGroup = { heading: string; href?: string; links: NavLink[] };
export type NavItem = {
  label: string;
  href: string;
  /** Dark pill shown first in the desktop dropdown. */
  shopAll?: NavLink;
  groups?: NavGroup[];
};

const shopLinks = (group: "vehicles" | "parts") => SHOP_CATEGORIES.filter((c) => c.group === group).map((c) => ({ label: c.name, href: `/shop/${c.slug}/` }));

export const NAV: NavItem[] = [
  {
    label: "Shop All",
    href: "/shop/",
    shopAll: { label: "All categories", href: "/shop/" },
    groups: [
      { heading: "Vehicles:", links: shopLinks("vehicles") },
      { heading: "Parts:", links: shopLinks("parts") },
    ],
  },
  {
    label: "Shop Golf Carts",
    href: "/shop-golf-carts/",
    shopAll: { label: "Shop All", href: "/shop-all/" },
    groups: [
      {
        heading: "Seats:",
        links: [
          { label: "2 – 4 Seater Golf Carts", href: "/2-4-seater-golf-carts/" },
          { label: "6 Seater Golf Carts", href: "/6-seater-golf-carts/" },
        ],
      },
      {
        heading: "Series:",
        links: [
          { label: "Performance (Most Popular)", href: "/performance-series/" },
          { label: "Cloud (Most Features)", href: "/cloud-series/" },
          { label: "Vision (Golfing)", href: "/vision-series/" },
          { label: "Beast (Hunting)", href: "/compare-beast-carts/" },
          { label: "Specialty Carts", href: "/specialty-carts/" },
        ],
      },
      {
        heading: "Shop Inventory:",
        href: "/inventory-golf-carts/",
        links: [
          {
            label: "New Cart Inventory",
            href: "/inventory-golf-carts/inventory/please_select_condition:New/sort/orderby%3Ameta_value_num%3Border%3AASC%3Bmeta_key%3Acashcard_filter_price/",
          },
          {
            label: "Pre Owned / Used Cart Inventory",
            href: "/inventory-golf-carts/inventory/please_select_condition:Pre-Owned//",
          },
        ],
      },
    ],
  },
  { label: "Compare Golf Carts", href: "/compare-carts/" },
  {
    label: "Golf Cart Accessories",
    href: "/golf-cart-accessories/",
    groups: [
      {
        heading: "",
        links: [
          { label: "Golf Cart Baskets", href: "/baskets/" },
          { label: "Golf Cart Batteries", href: "/batteries/" },
          { label: "Golf Cart Covers", href: "/covers/" },
          { label: "Golf Cart Cup Holders", href: "/cupholders/" },
          { label: "Golf Cart Mounts", href: "/mounts/" },
          { label: "Golf Cart Tires", href: "/tires/" },
          { label: "Golf Cart Windshields", href: "/windshields/" },
        ],
      },
    ],
  },
  { label: "Financing", href: "/financing/" },
  { label: "About Us", href: "/about-us/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact Us", href: "/contact-us/" },
];

export const FOOTER_MENU: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Shop All Categories", href: "/shop/" },
  { label: "Financing", href: "/financing/" },
  { label: "Locations", href: "/locations/" },
  { label: "Sitemap", href: "/sitemap/" },
];

export const FOOTER_SERVICE: NavLink[] = [
  { label: "Contact Us", href: "/contact-us/" },
  { label: "Returns and Refunds", href: "/returns-and-refunds/" },
];
