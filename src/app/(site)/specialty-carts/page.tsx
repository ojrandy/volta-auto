import { TabsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("specialty-carts", "Specialty Carts");

export default function Page() {
  return <TabsListing title="Specialty Carts" trail="Specialty Carts" onlyTab="Specialty Carts" />;
}
