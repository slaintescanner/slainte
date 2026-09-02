import { Link } from "@tanstack/react-router";
import { SláinteLogo } from "./logo";
import footerLandscape from "@/assets/footer-landscape.png.asset.json";

const columns: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: "SLÁINTE",
    links: [
      { label: "How to use", to: "/how-to-use" },
      { label: "Family", to: "/family" },
      { label: "Sovereignty", to: "/sovereignty" },
      { label: "Together", to: "/together" },
    ],
  },
  {
    heading: "LEARN MORE",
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
    <footer className="relative w-full overflow-hidden border-t border-border bg-card">
      {/* Full-bleed decorative landscape, anchored to the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] select-none"
        style={{
          backgroundImage: `url(${footerLandscape.url})`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "bottom right",
          backgroundSize: "cover",
        }}
      />

      {/* Content row sits in the clear upper band */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 pb-40 pt-10 sm:flex-row sm:items-start sm:justify-between sm:gap-12 sm:px-8 sm:pb-48 sm:pt-12 md:pb-56">
        {/* Left: logo + tagline */}
        <div className="flex flex-col items-center sm:items-start">
          <SláinteLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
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
              &copy; 2026 Sláinte
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
