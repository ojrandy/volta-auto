import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("baskets", "Baskets");

export default function Page() {
  return <AccessoryListing slug="baskets" trail="Baskets" />;
}
