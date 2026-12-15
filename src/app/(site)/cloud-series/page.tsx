import { ColumnsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("cloud-series", "Cloud Series");

export default function Page() {
  return <ColumnsListing slug="cloud-series" trail="Cloud Series" format="A" />;
}
