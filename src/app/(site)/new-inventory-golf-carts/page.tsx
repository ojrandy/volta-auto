import { InventoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("new-inventory-golf-carts", "New Inventory");

export default function Page() {
  return <InventoryListing title="New Inventory" trail="New Inventory" condition="New" />;
}
