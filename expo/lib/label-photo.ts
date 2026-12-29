// A label photo only has to be sharp enough to read print, and it is sent as text over the
// phone's connection, so the camera is asked for a mid-sized picture rather than its largest.
const LEGIBLE_EDGE = 1600;

/** The smallest picture size the camera offers that is still sharp enough to read a label, if it lists one. */
export function labelPictureSize(sizes: readonly string[]): string | undefined {
  let best: { size: string; area: number } | undefined;
  for (const size of sizes) {
    const m = /^(\d+)x(\d+)$/.exec(size);
    if (!m) continue;
    const w = Number(m[1]);
    const h = Number(m[2]);
    if (Math.max(w, h) < LEGIBLE_EDGE) continue;
    if (!best || w * h < best.area) best = { size, area: w * h };
  }
  return best?.size;
}

/** The photo as the server takes it, or null when the camera gave none. */
export function labelPhotoData(base64: string | undefined): string | null {
  return base64 ? `data:image/jpeg;base64,${base64}` : null;
}
