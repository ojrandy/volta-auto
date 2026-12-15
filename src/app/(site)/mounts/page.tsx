import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("mounts", "Mounts");

export default function Page() {
  return <AccessoryListing slug="mounts" trail="Mounts" />;
}
