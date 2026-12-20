// The Irish storefronts that open inside Sláinte, in the order My Shops shows them.
// Each logo is the shop's own, unaltered; ratio is the file's width / height.
// `start` is a real product page already linked to a scored product in the catalogue, so the shop
// opens with its true score showing. A shop with no linked page yet opens on its home page.
export const SHOPS = [
  {
    id: "dunnes",
    name: "Dunnes Stores",
    url: "https://www.dunnesstoresgrocery.com/",
    start:
      "https://www.dunnesstoresgrocery.com/product/killowen-farm-strawberry-live-cultured-yogurt-4-x-125g-id-100270846",
    logo: require("../assets/shops/dunnes.svg"),
    ratio: 581.51 / 171.74,
  },
  {
    id: "tesco",
    name: "Tesco",
    url: "https://www.tesco.ie/groceries/en-IE/",
    start: "https://www.tesco.ie/shop/en-IE/products/303350415",
    logo: require("../assets/shops/tesco.svg"),
    ratio: 678 / 192.46,
  },
  {
    id: "supervalu",
    name: "SuperValu",
    url: "https://shop.supervalu.ie/",
    start: "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1469557000",
    logo: require("../assets/shops/supervalu.svg"),
    ratio: 591.58 / 132.01,
  },
  {
    id: "aldi",
    name: "Aldi",
    url: "https://www.aldi.ie/",
    start: null,
    logo: require("../assets/shops/aldi.svg"),
    ratio: 82.4 / 98.9,
  },
  {
    id: "boots",
    name: "Boots",
    url: "https://www.boots.ie/",
    start:
      "https://www.boots.ie/wellthy-by-boots-daily-nutrition-vitamin-d3-and-k2-365-capsules-10382717",
    logo: require("../assets/shops/boots.svg"),
    ratio: 250 / 133,
  },
  {
    id: "amazon",
    name: "Amazon",
    url: "https://www.amazon.ie/",
    start: "https://www.amazon.ie/Mamia-Fragranced-Wipes-60-Pack/dp/B0C7LGZZ5M",
    logo: require("../assets/shops/amazon.svg"),
    ratio: 603 / 182,
  },
] as const;

export type Shop = (typeof SHOPS)[number];

export function shopById(id: string | undefined): Shop | undefined {
  return SHOPS.find((s) => s.id === id);
}
