import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteLocation, LocationForm } from "@/components/admin/location-form";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

/** Location slugs contain a slash (arkansas/fort-smith), hence the catch-all segment. */
export default async function EditLocationPage({ params }: { params: Promise<{ slug: string[] }> }) {
  await requireAdmin();
  const { slug } = await params;
  const location = await db.location.findUnique({ where: { slug: slug.map(decodeURIComponent).join("/") } });
  if (!location) notFound();
  return (
    <>
      <PageHeader title={location.name}>
        {location.active && <Button asChild variant="outline"><Link href={`/locations/${location.slug}/`} target="_blank">View on site</Link></Button>}
        <DeleteLocation id={location.id} name={location.name} />
      </PageHeader>
      <LocationForm location={location} />
    </>
  );
}
