import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("covers", "Covers");

export default function Page() {
  return <AccessoryListing slug="covers" trail="Covers" />;
}
