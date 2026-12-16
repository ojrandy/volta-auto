import { Search } from "lucide-react";

const field = "h-12 rounded-full border border-option-border bg-paper px-5 text-base focus-visible:outline-2 focus-visible:outline-brand-blue";

/** Plain GET form: filtering works without JavaScript and every result has its own URL. */
export function ShopSearch({ action, q = "", sort = "", brand = "", brands = [] }: { action: string; q?: string; sort?: string; brand?: string; brands?: string[] }) {
  return (
    <form method="get" action={action} role="search" className="flex flex-col gap-3 md:flex-row">
      <input type="search" name="q" defaultValue={q} placeholder="Search by name" aria-label="Search products" className={`${field} min-w-0 md:flex-1`} />
      {brands.length > 1 && (
        <select name="brand" defaultValue={brand} aria-label="Brand" className={field}>
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      )}
      <select name="sort" defaultValue={sort} aria-label="Sort by" className={field}>
        <option value="">Featured first</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="name">Name A–Z</option>
      </select>
      <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-pill px-8 font-bold text-paper uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
        <Search aria-hidden className="size-4" />
        Search
      </button>
    </form>
  );
}
