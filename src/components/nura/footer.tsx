import { Link } from "@tanstack/react-router";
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
    heading: "SLÁINTE",
    links: [
      { label: "How to use", to: "/how-to-use" },
      { label: "Our Story", to: "/story" },
      { label: "Journal", to: "/media" },

    ],
  },
  {
    heading: "LEARN MORE",
    links: [
      { label: "Methodology", to: "/methodology" },
      { label: "Contact", to: "/contact" },
      { label: "Barcode.ie", to: "https://barcode1.ie/" },
    ],
  },
];

export function Footer() {
  const visibleColumns = columns.map((c) => ({
    ...c,
    links: c.links,
  }));
  return (
    <footer className="relative w-full border-t border-border/70 bg-background">
      {/* Content row */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 py-12 sm:flex-row sm:items-start sm:justify-between sm:gap-12 sm:px-8 sm:py-14">
        {/* Left: logo + tagline + socials */}
        <div className="flex flex-col items-center sm:items-start">
          <SláinteLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
             {"\n"}
          </p>
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => {
              const Icon = socialIcons[social.key];
              return (
                <a
                  key={social.key}
                  href={social.web}
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                  onClick={(event) => {
                    event.preventDefault();
                    openSocialLinkInBrowser(social);
                  }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              );
            })}
            <span className="ml-1 text-sm font-bold text-muted-foreground">
              @slainte_scanner
            </span>
          </div>
        </div>

        {/* Right: link columns + legal */}
        <div className="flex flex-col items-center gap-6 sm:items-end">
          <div className="flex justify-center gap-12 text-center sm:gap-16">
            {visibleColumns.map((column) => (
              <div key={column.heading}>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-foreground sm:text-sm">
                  {column.heading}
                </h2>
                <ul className="mt-1.5">
                  {column.links.map((link) => (
                    <li key={link.to + link.label}>
                      {link.to.startsWith("https://") ? (
                        <a
                          href={link.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:text-primary"
                        >
                          {link.label}
                        </a>
                      ) : (
                      <Link
                        to={link.to}
                        className="inline-block py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-xs font-semibold text-muted-foreground">
            &copy; 2026 Sláinte
          </p>
        </div>
      </div>
    </footer>
  );
}
