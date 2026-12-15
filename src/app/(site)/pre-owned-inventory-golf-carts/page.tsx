import { InventoryListing, listingMetadata } from "@/components/catalog/listing-pages";

export const generateMetadata = () => listingMetadata("pre-owned-inventory-golf-carts", "Pre-Owned Inventory");

export default function Page() {
  return <InventoryListing title="Pre-Owned Inventory" trail="Pre-Owned" condition="Pre-Owned" />;
}
