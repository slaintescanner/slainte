// The Irish storefronts that open inside Sláinte, in the order My Shops shows them.
// Each logo is the shop's own, unaltered; ratio is the file's width / height.
export const SHOPS = [
  {
    id: "dunnes",
    name: "Dunnes Stores",
    url: "https://www.dunnesstoresgrocery.com/",
    logo: require("../assets/shops/dunnes.svg"),
    ratio: 581.51 / 171.74,
  },
  {
    id: "tesco",
    name: "Tesco",
    url: "https://www.tesco.ie/groceries/en-IE/",
    logo: require("../assets/shops/tesco.svg"),
    ratio: 678 / 192.46,
  },
  {
    id: "supervalu",
    name: "SuperValu",
    url: "https://shop.supervalu.ie/",
    logo: require("../assets/shops/supervalu.svg"),
    ratio: 591.58 / 132.01,
  },
  {
    id: "aldi",
    name: "Aldi",
    url: "https://www.aldi.ie/",
    logo: require("../assets/shops/aldi.svg"),
    ratio: 82.4 / 98.9,
  },
  {
    id: "boots",
    name: "Boots",
    url: "https://www.boots.ie/",
    logo: require("../assets/shops/boots.svg"),
    ratio: 250 / 133,
  },
  {
    id: "amazon",
    name: "Amazon",
    url: "https://www.amazon.ie/",
    logo: require("../assets/shops/amazon.svg"),
    ratio: 603 / 182,
  },
] as const;

export type Shop = (typeof SHOPS)[number];

export function shopById(id: string | undefined): Shop | undefined {
  return SHOPS.find((s) => s.id === id);
}
