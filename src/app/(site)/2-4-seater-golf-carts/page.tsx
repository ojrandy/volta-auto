import { CardsListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("2-4-seater-golf-carts", "2-4 Seater");

export default function Page() {
  return <CardsListing slug="2-4-seater-golf-carts" trail="2-4 Seater" />;
}
