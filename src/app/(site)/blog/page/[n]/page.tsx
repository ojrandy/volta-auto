import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex, blogPageCount } from "@/components/blog/blog-index";

export async function generateStaticParams() {
  const n = await blogPageCount();
  return Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps<"/blog/page/[n]">): Promise<Metadata> {
  const { n } = await params;
  return { title: `Golf Carts Blog – Page ${n} | ${SITE_NAME}`, alternates: { canonical: `/blog/page/${n}/` } };
}

export default async function BlogPageN({ params }: PageProps<"/blog/page/[n]">) {
  const { n } = await params;
  const page = Number(n);
  if (!Number.isInteger(page) || page < 2 || page > (await blogPageCount())) notFound();
  return <BlogIndex page={page} />;
}
