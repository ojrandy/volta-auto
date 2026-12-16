import Image from "next/image";
import Link from "next/link";
import { Pointer } from "lucide-react";
import { POSTS_PER_PAGE, getPosts } from "@/lib/content";
import { longDate } from "@/lib/dates";

export const blogPageCount = async () => Math.max(1, Math.ceil((await getPosts()).length / POSTS_PER_PAGE));

/** /blog/ (page 1) and /blog/page/<n>/. Server-paginated; "Load more" is a link to the next page. */
export async function BlogIndex({ page }: { page: number }) {
  const all = await getPosts();
  const pages = Math.max(1, Math.ceil(all.length / POSTS_PER_PAGE));
  const posts = all.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const shown = Math.min(all.length, page * POSTS_PER_PAGE);
  const href = (n: number) => (n === 1 ? "/blog/" : `/blog/page/${n}/`);
  return (
    <>
      <header className="mx-auto max-w-[1280px] px-5 pt-12 pb-9 md:px-8">
        <h1 className="text-center text-[40px] leading-[1.15] font-bold md:text-[56px]">Golf Carts Blog – Tips, News, and Updates</h1>
        <p className="mt-9 text-base">{`Showing ${posts.length} of ${all.length} Results`}</p>
      </header>
      <div className="bg-outlet-bg py-14">
        <ul className="mx-auto grid max-w-[1280px] gap-10 px-5 md:grid-cols-2 md:px-8 lg:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.slug} className="overflow-hidden bg-paper shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
              <Link href={`/${p.slug}/`} className="block h-full">
                <div className="relative aspect-[364/212] bg-outlet-bg">
                  {p.cover && <Image src={p.cover} alt={p.coverAlt} fill sizes="(min-width: 1024px) 364px, (min-width: 768px) 50vw, 100vw" className="object-cover" priority={i < 3} />}
                </div>
                <div className="p-[21px]">
                  <time dateTime={p.date} className="text-sm font-semibold text-label-muted">
                    {longDate(p.date)}
                  </time>
                  <h2 className="mt-4 text-xl leading-[1.45] font-bold">{p.title}</h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-16 text-center text-base">{`Showing ${shown} of ${all.length} Results`}</p>
        <nav aria-label="Blog pages" className="mt-9 flex flex-col items-center gap-5">
          {page < pages && (
            <Link href={href(page + 1)} className="inline-flex h-[62px] items-center gap-2 rounded-full border border-paper bg-pill px-8 font-bold text-paper uppercase shadow-[0_4px_10px_rgba(0,0,0,0.25)]">
              Load more articles <Pointer aria-hidden className="size-[18px]" />
            </Link>
          )}
          {page > 1 && <Link href={href(page - 1)} className="text-brand-blue">Newer articles</Link>}
          <a href="#main" className="text-brand-blue">Back to top</a>
        </nav>
      </div>
    </>
  );
}
