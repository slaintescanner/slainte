import type { SFSymbol } from "sf-symbols-typescript";

// The one tab list both layouts map over, so the phones and Quick view cannot drift.
export const tabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: string; web: string }[] = [
  { name: "index", title: "Scan", sf: { default: "barcode.viewfinder", selected: "barcode.viewfinder" }, md: "barcode_scanner", web: "barcode_scanner" },
  { name: "search", title: "Search", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
  { name: "history", title: "Your scans", sf: { default: "clock", selected: "clock.fill" }, md: "history", web: "history" },
];

export const accent = "#164b36";
export const accentDark = "#79d32f";
export const accentTint = "#d7efc6";
