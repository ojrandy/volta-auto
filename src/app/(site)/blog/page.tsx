import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog/blog-index";

export const metadata: Metadata = {
  title: `Golf Carts Blog – Tips, News, and Updates | ${SITE_NAME}`,
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return <BlogIndex page={1} />;
}
