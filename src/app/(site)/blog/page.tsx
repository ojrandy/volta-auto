import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog/blog-index";

export const metadata: Metadata = {
  title: "Golf Carts Blog – Tips, News, and Updates | Golfcarts.com",
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return <BlogIndex page={1} />;
}
