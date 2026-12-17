import type { SFSymbol } from "sf-symbols-typescript";

// The one tab list both layouts map over, so the phones and Quick view cannot drift.
// The sections follow the site's signed-in menu: dashboard, scanner, Sláinte+ and account.
export const tabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: string; web: string }[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "scan", title: "Scan", sf: { default: "barcode.viewfinder", selected: "barcode.viewfinder" }, md: "barcode_scanner", web: "barcode_scanner" },
  { name: "plus", title: "Sláinte+", sf: { default: "star", selected: "star.fill" }, md: "star", web: "star" },
  { name: "account", title: "Account", sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" }, md: "account_circle", web: "account_circle" },
];

export const accent = "#164b36";
export const accentDark = "#79d32f";
export const accentTint = "#d7efc6";
