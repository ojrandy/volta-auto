// Header / footer links. Golf cart and accessory labels/hrefs come from the live site (docs/02), the rest is the multi-category shop.
// The header menu with its products is assembled in src/lib/nav-menu.ts.

export type NavLink = { label: string; href: string };
export type MenuProduct = { slug: string; name: string; price: number | null; image: string };
/** One column of a dropdown: a list of links, or products followed by a "view all" link. */
export type MenuColumn = { heading?: string; links?: NavLink[]; products?: MenuProduct[]; note?: string; viewAll?: NavLink };
export type NavItem = { label: string; href: string; columns?: MenuColumn[] };

/** Company pages: top row of the desktop header, "More" in the mobile drawer. */
export const UTILITY_NAV: NavLink[] = [
  { label: "Compare Carts", href: "/compare-carts/" },
  { label: "Compare Bikes", href: "/compare-bikes/" },
  { label: "Financing", href: "/financing/" },
  { label: "About Us", href: "/about-us/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact Us", href: "/contact-us/" },
];

/** Footer columns. Keep them the same length so the grid stays even. */
export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Vehicles",
    links: [
      { label: "Golf Carts", href: "/shop-all/" },
      { label: "Electric Bikes", href: "/shop/electric-bikes/" },
      { label: "Dirt Bikes", href: "/shop/dirt-bikes/" },
      { label: "Banshees", href: "/shop/banshees/" },
      { label: "ATVs & UTVs", href: "/shop/atvs-utvs/" },
      { label: "Mini Bikes & Go-Karts", href: "/shop/mini-bikes-go-karts/" },
    ],
  },
  {
    title: "Cars & Parts",
    links: [
      { label: "Cars", href: "/shop/cars/" },
      { label: "Car Parts", href: "/shop/car-parts/" },
      { label: "Golf Cart Parts", href: "/shop/golf-cart-parts/" },
      { label: "Powersports Parts", href: "/shop/powersports-parts/" },
      { label: "Golf Cart Accessories", href: "/golf-cart-accessories/" },
      { label: "All Categories", href: "/shop/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about-us/" },
      { label: "Blog", href: "/blog/" },
      { label: "Locations", href: "/locations/" },
      { label: "Compare Carts", href: "/compare-carts/" },
      { label: "Sitemap", href: "/sitemap/" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Contact Us", href: "/contact-us/" },
      { label: "Financing", href: "/financing/" },
      { label: "Returns and Refunds", href: "/returns-and-refunds/" },
      { label: "Book an Appointment", href: "/request-appointment/" },
      { label: "Product Registration", href: "/product-registration/" },
      { label: "Help", href: "/help/" },
    ],
  },
];
