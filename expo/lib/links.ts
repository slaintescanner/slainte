import * as WebBrowser from "expo-web-browser";

import { type GetAppLinksOutput, getAppLinks } from "./api.gen";

export type AppLink = keyof GetAppLinksOutput;

let links: GetAppLinksOutput | null = null;

/** The site's public pages, as the server names them. */
export async function appLinks(): Promise<GetAppLinksOutput> {
  links ??= await getAppLinks();
  return links;
}

/** Opens one of the site's pages over the app. Resolves false when it could not be opened. */
export async function openLink(link: AppLink): Promise<boolean> {
  try {
    await WebBrowser.openBrowserAsync((await appLinks())[link]);
    return true;
  } catch {
    return false;
  }
}
