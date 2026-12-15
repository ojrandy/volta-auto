import { InventoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("inventory-golf-carts", "Inventory");

export default function Page() {
  return <InventoryListing title="Inventory" trail="Inventory" />;
}
