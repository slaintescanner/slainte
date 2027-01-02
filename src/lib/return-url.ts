/** This project's own preview addresses, such as id-preview--<project>.lovable.app. */
const PREVIEW_HOST = /^[a-z0-9-]+--9730cdf0-a79d-468f-b036-4e28fd4b99a6\.lovable\.app$/;
const OWN_HOSTS = new Set(["slainte.lovable.app", "preview--slainte.lovable.app"]);

/**
 * Only this site's own pages may be the place a buyer returns to after paying: the Sláinte domains,
 * the published address and this project's previews. Any other address is refused, including other
 * sites that merely share the hosting domain.
 */
export function isOwnReturnUrl(returnUrl: string): boolean {
  try {
    const { protocol, hostname } = new URL(returnUrl.replace("{CHECKOUT_SESSION_ID}", "x"));
    if (hostname === "localhost") return true;
    if (protocol !== "https:") return false;
    return /(^|\.)tryslainte\.(ie|com)$/.test(hostname) || OWN_HOSTS.has(hostname) || PREVIEW_HOST.test(hostname);
  } catch {
    return false;
  }
}
