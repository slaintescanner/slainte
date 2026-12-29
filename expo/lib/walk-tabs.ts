import type { SFSymbol } from "sf-symbols-typescript";

// The walking section's own tabs, kept apart from the main app's. `centre` marks the raised Record button.
export const walkTabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: string; centre?: boolean }[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "maps", title: "Maps", sf: { default: "map", selected: "map.fill" }, md: "map" },
  { name: "record", title: "Record", sf: { default: "figure.walk", selected: "figure.walk" }, md: "directions_walk", centre: true },
  { name: "groups", title: "Groups", sf: { default: "person.2", selected: "person.2.fill" }, md: "group" },
  { name: "you", title: "You", sf: { default: "person", selected: "person.fill" }, md: "person" },
];

// Screens reached from a tab keep that tab lit.
export const walkTabOf: Record<string, string> = {
  history: "you",
  words: "you",
  "detail/[id]": "you",
  "route/[id]": "maps",
};
