import { ModelsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("compare-carts", "Compare Carts");

export default function Page() {
  return <ModelsListing slug="compare-carts" trail="Compare Carts" />;
}
