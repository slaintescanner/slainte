import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";

const columns: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "How Nura Works", to: "/how-nura-works" },
      { label: "Nura Score", to: "/nura-score" },
      { label: "Scan", to: "/scan" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Methodology", to: "/methodology" },
      { label: "FAQ", to: "/faq" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="w-full overflow-hidden border-t border-border bg-background">
      {/* Row 1: compact content row */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 py-10 sm:flex-row sm:items-start sm:justify-between sm:gap-12 sm:px-8 sm:py-12">
        {/* Left: logo + tagline */}
        <div className="flex flex-col items-center sm:items-start">
          <NuraLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            Know what's inside.
          </p>
        </div>

        {/* Right: link columns + legal */}
        <div className="flex flex-col items-center gap-6 sm:items-end">
          <div className="flex justify-center gap-12 text-center sm:gap-16">
            {columns.map((column) => (
              <div key={column.heading}>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-foreground sm:text-sm">
                  {column.heading}
                </h2>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link
                        to={link.to}
                        className="text-sm font-bold text-muted-foreground transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3 sm:items-end">
            <nav className="flex flex-wrap justify-center gap-5 text-sm font-bold text-primary">
              <Link to="/privacy" className="transition-colors hover:text-accent-foreground">
                Privacy
              </Link>
              <Link to="/terms" className="transition-colors hover:text-accent-foreground">
                Terms
              </Link>
              <Link to="/cookies" className="transition-colors hover:text-accent-foreground">
                Cookies
              </Link>
            </nav>
            <p className="text-xs font-semibold text-muted-foreground">
              &copy; 2026 Nura
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: full-bleed banner image */}
      <div className="relative h-40 w-full sm:h-52 md:h-64">
        <FooterBanner />
      </div>
    </footer>
  );
}

/**
 * Banner strip along the bottom of the footer, full-bleed.
 * Placeholder gradient until the user's footer image is attached and externalized.
 */
function FooterBanner() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full"
      style={{
        background:
          "linear-gradient(120deg, oklch(0.781 0.209 134.7) 0%, oklch(0.62 0.16 150) 45%, oklch(0.45 0.11 163) 100%)",
      }}
    />
  );
}
