import { ColumnsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("performance-series", "Performance Series");

export default function Page() {
  return <ColumnsListing slug="performance-series" trail="Performance Series" format="A" />;
}
