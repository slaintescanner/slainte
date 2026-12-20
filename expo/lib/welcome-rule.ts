/**
 * Whether the welcome screen opens the app: only on a phone that has never shown it, with nobody signed in and no
 * scans saved on it, so signed-in and returning people go straight to their dashboard.
 */
export function shouldShowWelcome(state: { seen: boolean; signedIn: boolean; hasScans: boolean }): boolean {
  return !state.seen && !state.signedIn && !state.hasScans;
}
