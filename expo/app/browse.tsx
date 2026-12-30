import { ShopBrowser } from "@/components/ShopBrowser";

const ANYWHERE = { id: "web", name: "Browse Web", url: "", start: "" };

// Any website, in the same browser as My Shops, with an address to type.
export default function BrowseScreen() {
  return <ShopBrowser shop={ANYWHERE} open />;
}
