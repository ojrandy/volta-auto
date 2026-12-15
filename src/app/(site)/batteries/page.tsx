import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("batteries", "Batteries");

export default function Page() {
  return <AccessoryListing slug="batteries" trail="Batteries" />;
}
