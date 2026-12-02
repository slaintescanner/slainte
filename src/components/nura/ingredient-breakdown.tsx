import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { concernLabel, type IngredientEntry } from "@/services/score/ingredientList";
import type { Concern } from "@/services/score/types";

function dotClass(concern: Concern): string {
  switch (concern) {
    case "high":
      return "bg-risk-high";
    case "moderate":
      return "bg-risk-moderate";
    case "low":
      return "bg-risk-low";
    default:
      return "bg-risk-free";
  }
}

function IngredientRow({ entry }: { entry: IngredientEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="min-w-0">
          <span className="block truncate text-base font-bold">{entry.displayName}</span>
          <span className="flex items-center gap-2 pt-1 text-sm text-muted-foreground">
            <span className={`h-2.5 w-2.5 rounded-full ${dotClass(entry.concern)}`} aria-hidden />
            {concernLabel(entry.concern)}
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <div className="space-y-2 pb-5 pr-8 text-sm text-muted-foreground">
          {entry.role && (
            <p className="text-xs font-bold uppercase tracking-[0.16em]">{entry.role}</p>
          )}
          <p className="leading-relaxed [text-wrap:pretty]">{entry.explanation}</p>
          {entry.evidence && (
            <p className="text-xs font-bold uppercase tracking-[0.14em]">
              Evidence: {entry.evidence}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

export function IngredientBreakdown({ entries }: { entries: IngredientEntry[] }) {
  const [showAll, setShowAll] = useState(false);
  if (entries.length === 0) return null;

  const flagged = entries.filter((entry) => entry.concern !== "none");
  const clear = entries.filter((entry) => entry.concern === "none");
  const visible = showAll ? entries : flagged.length ? flagged : entries.slice(0, 6);

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-bold sm:text-xl">Ingredients</h2>
        {entries.length > visible.length && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="text-sm font-bold text-primary"
          >
            See all
          </button>
        )}
      </div>

      <ul className="rounded-2xl border border-border bg-card px-5">
        {visible.map((entry) => (
          <IngredientRow key={entry.displayName} entry={entry} />
        ))}

        {!showAll && flagged.length > 0 && clear.length > 0 && (
          <li className="border-t border-border">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left"
            >
              <span>
                <span className="block text-base font-bold">
                  {clear.length} other {clear.length === 1 ? "ingredient" : "ingredients"}
                </span>
                <span className="flex items-center gap-2 pt-1 text-sm text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-risk-free" aria-hidden />
                  No attention flags
                </span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          </li>
        )}
      </ul>

      <p className="text-xs text-muted-foreground">
        Attention levels come from Sláinte's additive reference, built on the EU additive framework.
        They show what is worth understanding on a label, not a safety or medical judgement.
      </p>
    </section>
  );
}
