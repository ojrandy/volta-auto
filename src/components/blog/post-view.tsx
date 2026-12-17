import { SITE_NAME } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/content";
import { longDate } from "@/lib/dates";
import { clean } from "@/lib/sanitize";

export function postJsonLd(p: Post, site: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    datePublished: p.date,
    image: p.cover ? `${site}${p.cover}` : undefined,
    mainEntityOfPage: `${site}/${p.slug}/`,
    publisher: { "@type": "Organization", name: SITE_NAME },
  };
}

export function PostView({ post, site }: { post: Post; site: string }) {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(postJsonLd(post, site)).replace(/</g, "\\u003c") }} />
      <header className="relative isolate overflow-hidden bg-ink text-paper">
        {post.cover && <Image src={post.cover} alt="" fill sizes="100vw" className="-z-20 object-cover" priority />}
        <div className="absolute inset-0 -z-10 bg-ink/65" aria-hidden />
        <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 md:py-10">
          <nav aria-label="Breadcrumb" className="text-sm">
            <Link href="/shop-all/">Golf Carts</Link> » <Link href="/blog/">Blog</Link>
          </nav>
          <h1 className="mt-2 max-w-[900px] text-[32px] leading-[1.2] font-bold md:text-[44px]">{post.title}</h1>
          <time dateTime={post.date} className="mt-3 block text-sm font-semibold">
            {longDate(post.date)}
          </time>
        </div>
      </header>
      <div className="rich mx-auto max-w-[1280px] px-5 py-10 md:px-8 [&_h2]:text-[32px] [&_h2]:font-normal md:[&_h2]:text-[40px]" dangerouslySetInnerHTML={{ __html: clean(post.body) }} />
    </article>
  );
}
