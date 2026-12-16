import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Previous / next links that keep the other query parameters. */
export function Pager({ base, params, page, pageSize, total }: { base: string; params: Record<string, string | undefined>; page: number; pageSize: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return <p className="mt-3 text-sm text-muted-foreground">{total} total</p>;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page: p > 1 ? String(p) : undefined })) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <div className="mt-3 flex items-center gap-3 text-sm">
      <span className="text-muted-foreground">Page {page} of {pages} · {total} total</span>
      {page > 1 && <Button asChild variant="outline" size="sm"><Link href={href(page - 1)}>Previous</Link></Button>}
      {page < pages && <Button asChild variant="outline" size="sm"><Link href={href(page + 1)}>Next</Link></Button>}
    </div>
  );
}
