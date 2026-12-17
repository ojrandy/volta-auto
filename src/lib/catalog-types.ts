/** Shapes shared by the server catalog and the client configurator. No server-only imports here. */

export type Choice = {
  label: string;
  /** whole dollars added to the total */
  price: number;
  swatch: string | null;
  preview: string | null;
};

export type OptionGroup = {
  key: string;
  label: string;
  type: "swatch" | "radio" | "checkbox" | "select";
  required: boolean;
  choices: Choice[];
  /**
   * Visible only while another group has a matching choice selected. `match` is compared with
   * the selected choice label: "starts:Gas" or "eq:Lifted Suspension". Rules measured on /product/w5/.
   */
  showWhen?: { group: string; match: string };
};

export type PriceInfo = {
  msrp: number | null;
  /** "FACTORY PRICE · SAVE $300" */
  save: number | null;
  /** big price */
  price: number | null;
  monthly: number | null;
  /** "PAY IN FULL · SAVE $1,200 MORE" */
  payInFullSave: number | null;
  cash: number | null;
  couponValue: number | null;
  couponPrice: number | null;
  promoLabel: string | null;
  promoEnds: string | null;
  legal: string | null;
  /** The live page prints the coupon/ZIP block only on some carts */
  hasCoupon: boolean;
};

export type Img = { url: string; alt: string };

export type BodyTab = { title: string; html: string };

export type CatalogProduct = {
  slug: string;
  name: string;
  kind: "cart" | "accessory" | "inventory";
  condition: "New" | "Pre-Owned" | null;
  /** crawl category slugs, e.g. performance, baskets, pre-owned */
  categories: string[];
  seats: number | null;
  price: PriceInfo;
  images: Img[];
  videos: string[];
  rating: number | null;
  reviewCount: number | null;
  options: OptionGroup[];
  infoSheetUrl: string | null;
  related: string[];
  /** sanitized HTML */
  shortHtml: string;
  tabs: BodyTab[];
  seo: { title: string; description: string };
  /** inventory cards: "Year: 2023 / Powertrain: Gas ..." */
  facts: string[];
  published: boolean;
  /** single physical unit; its availability is shown and it cannot be ordered twice */
  oneOff: boolean;
  availability: "AVAILABLE" | "RESERVED" | "SOLD";
};

export const money = (n: number | null | undefined) => (n == null ? "" : `$${n.toLocaleString("en-US")}`);

/** Selection state: group key -> selected choice labels */
export type Selection = Record<string, string[]>;

function isShown(g: OptionGroup, groups: OptionGroup[], sel: Selection): boolean {
  if (!g.showWhen) return true;
  const src = groups.find((x) => x.key === g.showWhen!.group);
  if (!src || !isShown(src, groups, sel)) return false;
  const [mode, value] = [g.showWhen.match.split(":")[0], g.showWhen.match.slice(g.showWhen.match.indexOf(":") + 1)];
  return (sel[src.key] ?? []).some((l) => (mode === "starts" ? l.startsWith(value) : l === value));
}

export function visibleGroups(groups: OptionGroup[], sel: Selection): OptionGroup[] {
  return groups.filter((g) => isShown(g, groups, sel));
}

/** Sum of the selected choice prices over the visible groups. Prices are copied from the live page, never recomputed. */
export function optionsTotal(groups: OptionGroup[], sel: Selection): number {
  let sum = 0;
  for (const g of visibleGroups(groups, sel)) {
    for (const label of sel[g.key] ?? []) {
      sum += g.choices.find((c) => c.label === label)?.price ?? 0;
    }
  }
  return sum;
}
