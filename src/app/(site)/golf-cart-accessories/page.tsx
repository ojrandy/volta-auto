import { AccessoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("golf-cart-accessories", "Accessories");

export default function Page() {
  return <AccessoryListing slug="golf-cart-accessories" trail="Accessories" />;
}
