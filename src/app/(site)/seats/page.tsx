import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("seats", "Seats");

export default function Page() {
  return <AccessoryListing slug="seats" trail="Seats" />;
}
