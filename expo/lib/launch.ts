/**
 * What the app opens on: nothing until the saved session has been read, then the welcome for a signed-out
 * person and Home for a signed-in one. The tabs are never offered while signed out or while still checking.
 */
export function launchScreen(state: { checking: boolean; signedIn: boolean }): "checking" | "welcome" | "home" {
  if (state.checking) return "checking";
  return state.signedIn ? "home" : "welcome";
}
