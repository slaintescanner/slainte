export const SITE_ORIGIN = "https://tryslainte.ie";
export function scoreCardMarkdown(score: number | null | undefined): string {
  if (score == null) return "";
  return `![Sláinte Score ${score}/100](${SITE_ORIGIN}/api/public/score-card?score=${score})\n\n`;
}
