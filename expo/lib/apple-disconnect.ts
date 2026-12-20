import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";

/**
 * After an account that used Sign in with Apple is deleted, opens Lovable's page where the person
 * disconnects Sláinte from their Apple account. The App Store asks for this step; the account is
 * deleted whether or not they finish it.
 */
export async function disconnectApple(): Promise<void> {
  const projectUrl = process.env.EXPO_PUBLIC_LOVABLE_API_URL;
  const scheme = Constants.expoConfig?.scheme;
  const first = Array.isArray(scheme) ? scheme[0] : scheme;
  if (!projectUrl || !first) return;
  // The same return link sign-in uses: the page only accepts a registered one.
  const back = `${first}://oauth-callback`;
  try {
    await WebBrowser.openAuthSessionAsync(
      `${projectUrl.replace(/\/+$/, "")}/~oauth/apple/revoke?redirect_uri=${encodeURIComponent(back)}`,
      back,
    );
  } catch {
    // They can still remove the app under Sign in with Apple in their Apple Account settings.
  }
}
