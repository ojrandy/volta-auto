import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("cupholders", "Cupholders");

export default function Page() {
  return <AccessoryListing slug="cupholders" trail="Cupholders" />;
}
