import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";

const columns: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "How Nura Works", to: "/how-nura-works" },
      { label: "Nura Score", to: "/nura-score" },
      { label: "Score Explained", to: "/nura-score/explained" },
      { label: "Scan", to: "/scan" },
      { label: "Recommendations", to: "/recommendations" },
    ],
  },
  {
    heading: "Food",
    links: [
      { label: "Food", to: "/food" },
      { label: "Protein Bars", to: "/food/protein-bars" },
      { label: "Cereal", to: "/food/cereal" },
      { label: "Drinks", to: "/food/drinks" },
    ],
  },
  {
    heading: "Supplements",
    links: [
      { label: "Supplements", to: "/supplements" },
      { label: "Vitamins", to: "/supplements/vitamins" },
      { label: "Minerals", to: "/supplements/minerals" },
      { label: "Protein Powder", to: "/supplements/protein-powder" },
      { label: "Creatine", to: "/supplements/creatine" },
    ],
  },
  {
    heading: "Compare",
    links: [
      { label: "Compare", to: "/compare" },
      { label: "Protein Bars", to: "/compare/protein-bars" },
      { label: "Cereal", to: "/compare/cereal" },
      { label: "Protein Powder", to: "/compare/protein-powder" },
      { label: "Supplements", to: "/compare/supplements" },
      { label: "Vitamins", to: "/compare/vitamins" },
    ],
  },
  {
    heading: "Learn",
    links: [
      { label: "Nutrition", to: "/learn/nutrition" },
      { label: "Food Labels", to: "/learn/food-labels" },
      { label: "Supplements", to: "/learn/supplements" },
      { label: "Ingredients", to: "/learn/ingredients" },
      { label: "Nutrition FAQs", to: "/learn/faqs" },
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
    <footer className="border-t border-border bg-background px-5 py-14 text-center sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10">
        <div className="flex flex-col items-center">
          <NuraLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            Know what's inside.
          </p>
        </div>

        <div className="grid w-full gap-8 text-center sm:grid-cols-2 lg:grid-cols-3">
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

        <nav className="flex flex-wrap justify-center gap-6 text-sm font-bold text-primary">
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
        <p className="text-xs font-semibold text-muted-foreground">&copy; 2026 Nura</p>
      </div>
    </footer>
  );
}
