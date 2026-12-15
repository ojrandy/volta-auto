import { CardsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("6-seater-golf-carts", "6 Seater");

export default function Page() {
  return <CardsListing slug="6-seater-golf-carts" trail="6 Seater" />;
}
