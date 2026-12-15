import { TabsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("shop-all", "Shop All");

export default function Page() {
  return <TabsListing title="Shop All" trail="Shop All" />;
}
