import { CardsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("vision-series", "Vision Series");

export default function Page() {
  return <CardsListing slug="vision-series" trail="Vision Series" />;
}
