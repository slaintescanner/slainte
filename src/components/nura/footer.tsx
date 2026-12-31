import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Instagram } from "lucide-react";
import { SláinteLogo } from "./logo";
import {
  SOCIAL_LINKS,
  openSocialLinkInBrowser,
  type SocialKey,
} from "@/lib/social-links";

function TikTokMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.01-2.86-.54-3.98-1.58-2.03-1.82-2.93-4.78-2.17-7.42.58-2.03 2.09-3.74 4.02-4.56 1.38-.59 2.94-.76 4.42-.58.01 1.53.02 3.05.02 4.58-1.42-.16-2.94-.17-4.25.63-1.14.68-1.96 1.87-2.06 3.23-.02.52-.01 1.04-.02 1.56.08.97.52 1.93 1.24 2.59.92.84 2.22 1.19 3.47.97 1.18-.2 2.25-.96 2.8-2.03.21-.41.39-.84.44-1.3.06-1.47.02-2.94.03-4.41.01-5.13 0-10.26 0-15.39z" />
    </svg>
  );
}

function InstagramMark({ className }: { className?: string }) {
  return <Instagram className={className} strokeWidth={1.9} />;
}

const socialIcons: Record<SocialKey, typeof TikTokMark> = {
  tiktok: TikTokMark,
  instagram: InstagramMark,
};

const columns: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: "Sláinte",
    links: [
      { label: "How to use", to: "/how-to-use" },
      { label: "Our story", to: "/story" },
      { label: "Methodology", to: "/methodology" },
    ],
  },
  {
    heading: "Scanners &\u00a0Tools",
    links: [
      { label: "Additive checker", to: "/additive-checker" },
      { label: "Fitness & nutrition", to: "/fitness-nutrition" },
      { label: "Protein calculator", to: "/learn/how-much-protein-do-i-need" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "FAQ", to: "/faq" },
      { label: "Contact", to: "/contact" },
      { label: "Delete account", to: "/delete-account" },
      { label: "Barcode.ie", to: "https://barcode1.ie/" },
    ],
  },
  {
    heading: "Read",
    links: [{ label: "Journal", to: "/media" }],
  },
];

const linkClass =
  "inline-block py-1 text-[13px] font-semibold text-foreground underline decoration-border decoration-1 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary";

function FooterSignup() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    const formId = "cb428ced-d880-4bec-91cc-16a3eea7f9c8";
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://subscribe-forms.beehiiv.com/v3/loader.js";
    script.setAttribute("data-beehiiv-form", formId);
    const observer = new MutationObserver(() => {
      const iframe = host.querySelector("iframe");
      if (iframe) iframe.title = "Sláinte newsletter signup";
    });
    observer.observe(host, { childList: true, subtree: true });
    host.appendChild(script);

    return () => {
      observer.disconnect();
      const embeds = (window as Window & {
        __bhv_embeds?: Record<string, { destroy: () => void }>;
      }).__bhv_embeds;
      embeds?.[formId]?.destroy();
      host.replaceChildren();
    };
  }, []);

  return <div ref={container} data-testid="footer-signup" className="flow-root min-w-0 w-full overflow-hidden [&_iframe]:-m-20 [&_iframe]:w-[calc(100%_+_160px)]!" />;
}

export function Footer() {
  return (
    <footer className="relative w-full border-t border-border/70 bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-6 py-10 sm:px-8 sm:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-5 lg:grid-cols-[minmax(105px,0.9fr)_repeat(4,minmax(0,1fr))_minmax(320px,2.7fr)] lg:gap-x-5">
          <div className="col-span-2 sm:col-span-1">
            <SláinteLogo markClassName="h-7 w-7" wordClassName="text-xl" />
            <div className="mt-4 flex items-center gap-1 -ml-2">
              {SOCIAL_LINKS.map((social) => {
                const Icon = socialIcons[social.key];
                return (
                  <a
                    key={social.key}
                    href={social.web}
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary hover:text-primary"
                    onClick={(event) => {
                      event.preventDefault();
                      openSocialLinkInBrowser(social);
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>
          {columns.map((column) => (
            <div key={column.heading}>
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">
                {column.heading}
              </h2>
              <ul className="mt-2 space-y-1">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    {link.to.startsWith("https://") ? (
                      <a href={link.to} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to} className={linkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-5 lg:col-span-1">
            <FooterSignup />
          </div>
        </div>
        <div className="mt-12 border-t border-border/70 pt-6">
          <p className="text-xs font-medium text-muted-foreground">
            &copy; 2026 Sláinte. Made in Ireland.
          </p>
        </div>
      </div>
    </footer>
  );
}
