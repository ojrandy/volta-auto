import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { DeleteProduct, ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

export default async function EditProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { slug } }),
    db.category.findMany({ orderBy: [{ kind: "asc" }, { sort: "asc" }], select: { id: true, name: true, kind: true } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHeader title={product.name}>
        <Button asChild variant="outline"><Link href={`/product/${product.slug}/`} target="_blank">View on site</Link></Button>
        <DeleteProduct id={product.id} name={product.name} />
      </PageHeader>
      <ProductForm product={product} categories={categories} />
    </>
  );
}
