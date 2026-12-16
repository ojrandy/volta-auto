import { LocationForm } from "@/components/admin/location-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/server/admin";

export default async function NewLocationPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New location" />
      <LocationForm />
    </>
  );
}
