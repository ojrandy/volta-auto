import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("tires", "Tires");

export default function Page() {
  return <AccessoryListing slug="tires" trail="Tires" />;
}
