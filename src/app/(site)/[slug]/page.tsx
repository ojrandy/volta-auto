import { SITE_NAME, SITE_URL } from "@/lib/brand";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/blog/post-view";
import { FORM_BY_SLUG, SiteForm } from "@/components/forms/site-form";
import { CouponOnly } from "@/components/site/coupon-gate";
import { getContentPage, getContentSlugs, getPost, getPosts } from "@/lib/content";
import { clean } from "@/lib/sanitize";

const SITE = SITE_URL;

/**
 * Flat top-level URLs: content pages (Page table) and blog posts (Post table).
 * Next resolves every folder under (site)/ first, so this only receives slugs that no other route owns;
 * anything unknown is a 404.
 */
export async function generateStaticParams() {
  const [pages, posts] = await Promise.all([getContentSlugs(), getPosts()]);
  return [...new Set([...pages, ...posts.map((p) => p.slug)])].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getContentPage(slug);
  if (page) return { title: page.seoTitle || `${page.title} - ${SITE_NAME}`, description: page.seoDescription || undefined, alternates: { canonical: `/${slug}/` } };
  const post = await getPost(slug);
  if (post) {
    const title = post.seoTitle || `${post.title} - ${SITE_NAME}`;
    return { title, description: post.seoDescription || post.excerpt.replace(/\s*\[…\]$/, "") || undefined, alternates: { canonical: `/${slug}/` }, openGraph: { title, type: "article", images: post.cover ? [post.cover] : undefined } };
  }
  return { robots: { index: false } };
}

export default async function FlatSlugPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const page = await getContentPage(slug);
  if (page) {
    const hasH1 = /<h1[\s>]/i.test(page.body);
    // The crawl holds the old Gravity Forms iframe; the form replaces it in place (or follows the text if there is none).
    const form = FORM_BY_SLUG[slug];
    const [before, ...rest] = form ? page.body.split(/<iframe[\s\S]*?<\/iframe>/i) : [page.body];
    const after = rest.join("");
    const article = (
      <article className="rich mx-auto max-w-[1000px] px-5 py-12 md:px-8">
        {!hasH1 && <h1>{page.title}</h1>}
        <div className="contents" dangerouslySetInnerHTML={{ __html: clean(before) }} />
        {form && <SiteForm kind={form} />}
        {after && <div className="contents" dangerouslySetInnerHTML={{ __html: clean(after) }} />}
      </article>
    );
    if (!/coupon|nextdoor/.test(slug)) return article;
    const ended = (
      <div className="rich mx-auto max-w-[1000px] px-5 py-12 md:px-8">
        <h1>This coupon has ended</h1>
        <p>Our coupon offer ran through December 31.</p>
      </div>
    );
    return <CouponOnly fallback={ended}>{article}</CouponOnly>;
  }
  const post = await getPost(slug);
  if (post) return <PostView post={post} site={SITE} />;
  notFound();
}
