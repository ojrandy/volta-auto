import { ColumnsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("compare-beast-carts", "Compare Beast Carts");

export default function Page() {
  return <ColumnsListing slug="compare-beast-carts" trail="Compare Beast Carts" format="B" />;
}
