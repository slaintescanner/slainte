// Browser-safe module: nothing reads window, document or navigator at import time,
// so it can be pulled into server-rendered routes without breaking SSR.

export type SocialKey = "tiktok" | "instagram";

export type SocialLink = {
  key: SocialKey;
  handle: string;
  label: string;
  /** Profile page: used on desktop, and on a phone when the app is not installed. */
  web: string;
  /** Deep link that hands the profile straight to the platform's own app. */
  app: string;
};

export const SOCIAL_HANDLES = {
  tiktok: "slainte_scanner",
  instagram: "slainte_scanner",
} as const;

export const SOCIAL_LINKS: SocialLink[] = [
  {
    key: "tiktok",
    handle: SOCIAL_HANDLES.tiktok,
    label: `Sláinte on TikTok, @${SOCIAL_HANDLES.tiktok}`,
    web: `https://www.tiktok.com/@${SOCIAL_HANDLES.tiktok}`,
    app: `snssdk1233://user?user_name=${SOCIAL_HANDLES.tiktok}`,
  },
  {
    key: "instagram",
    handle: SOCIAL_HANDLES.instagram,
    label: `Sláinte on Instagram, @${SOCIAL_HANDLES.instagram}`,
    web: `https://www.instagram.com/${SOCIAL_HANDLES.instagram}/`,
    app: `instagram://user?username=${SOCIAL_HANDLES.instagram}`,
  },
];

const MOBILE_USER_AGENT = /Android|iPhone|iPad|iPod/i;

export function isMobileUserAgent(userAgent: string): boolean {
  return MOBILE_USER_AGENT.test(userAgent);
}

export type SocialEnv = {
  userAgent: string;
  /** Navigates the current tab. */
  assign: (url: string) => void;
  /** Opens the profile in a new tab. */
  openInNewTab: (url: string) => void;
  /** True once the tab is backgrounded, which means an app took over. */
  isHidden: () => boolean;
  schedule: (run: () => void, ms: number) => void;
  fallbackMs?: number;
};

/**
 * Phones go straight to the app. If the app is not installed the tab is still
 * showing our page after a moment, so the profile page opens instead.
 * Desktops get the profile page in a new tab.
 */
export function openSocialLink(link: SocialLink, env: SocialEnv): void {
  if (!isMobileUserAgent(env.userAgent)) {
    env.openInNewTab(link.web);
    return;
  }

  env.assign(link.app);
  env.schedule(() => {
    if (!env.isHidden()) env.assign(link.web);
  }, env.fallbackMs ?? 700);
}

export function openSocialLinkInBrowser(link: SocialLink): void {
  if (typeof window === "undefined") return;
  openSocialLink(link, {
    userAgent: navigator.userAgent,
    assign: (url) => {
      window.location.href = url;
    },
    openInNewTab: (url) => {
      window.open(url, "_blank", "noopener,noreferrer");
    },
    isHidden: () => document.hidden,
    schedule: (run, ms) => {
      window.setTimeout(run, ms);
    },
  });
}
