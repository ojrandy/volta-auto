import { CardsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("beast-series", "Beast Series");

export default function Page() {
  return <CardsListing slug="beast-series" trail="Beast Series" />;
}
