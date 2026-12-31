/** The line above the swaps list: how many there are and what changing them all is worth on average. */
export function swapSummary(gains: number[]): string {
  if (gains.length === 0) return "";
  const average = Math.round(gains.reduce((sum, g) => sum + g, 0) / gains.length);
  const count = gains.length === 1 ? "1 swap" : `${gains.length} swaps`;
  return `${count}, ${average} ${average === 1 ? "point" : "points"} higher on average`;
}
