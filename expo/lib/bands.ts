export type Band = "Excellent" | "Good" | "Poor" | "Bad" | "__unknown__";

// The four Sláinte Score colours, the same as the site's scale.
const fills: Record<string, string> = { Excellent: "#48bb54", Good: "#f5cb31", Poor: "#fa8615", Bad: "#e92d2c" };

export function bandColor(band: Band | null | undefined): string {
  return (band && fills[band]) || "#8a998f";
}

/** Ink that reads on the band fill. */
export function bandInk(band: Band | null | undefined): string {
  return band === "Bad" ? "#ffffff" : "#0f3527";
}

export function bandLabel(band: Band | null | undefined): string {
  return band && band !== "__unknown__" ? band : "Not scored";
}
