/** Sláinte+ is sold through Apple only. Everywhere else the phone shows a member note and never asks about an offer. */
export function soldHere(os: string): boolean {
  return os === "ios";
}

export const NOT_SOLD_HERE = {
  title: "Sláinte+ purchases are not available here yet.",
  body: "Already a member? Your access is available when you sign in.",
} as const;
