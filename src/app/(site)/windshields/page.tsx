import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("windshields", "Windshields");

export default function Page() {
  return <AccessoryListing slug="windshields" trail="Windshields" />;
}
