import { ColumnsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("compare-golf-carts", "Compare Golf Carts");

export default function Page() {
  return <ColumnsListing slug="compare-golf-carts" trail="Compare Golf Carts" format="A" picker />;
}
