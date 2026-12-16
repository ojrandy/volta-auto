import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: [{ kind: "asc" }, { sort: "asc" }], select: { id: true, name: true, kind: true } });
  return (
    <>
      <PageHeader title="New product" />
      <ProductForm categories={categories} />
    </>
  );
}
