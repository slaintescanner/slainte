import type { SFSymbol } from "sf-symbols-typescript";

// The one tab list the tab bar maps over. `centre` marks the raised middle button.
export const tabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: string; centre?: boolean }[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "scan", title: "Scan", sf: { default: "barcode.viewfinder", selected: "barcode.viewfinder" }, md: "barcode_scanner" },
  { name: "shops", title: "My Shops", sf: { default: "bag", selected: "bag.fill" }, md: "shopping_bag", centre: true },
  { name: "agent", title: "Agent", sf: { default: "sparkles", selected: "sparkles" }, md: "auto_awesome" },
  { name: "account", title: "Me", sf: { default: "person", selected: "person.fill" }, md: "person" },
];

// The raised centre button while it is not the open tab: a quiet green, not the full brand fill.
export const centreQuiet = {
  light: { fill: "#d7efc6", ink: "#164b36" },
  dark: { fill: "#2c4a3a", ink: "#c4d3c0" },
} as const;

export const barShadow = {
  light: "0 6px 24px rgba(23,32,25,0.14)",
  dark: "0 6px 24px rgba(0,0,0,0.5)",
} as const;
