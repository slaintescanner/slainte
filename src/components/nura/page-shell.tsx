import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { JOURNAL, formatDate } from "@/lib/journal";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Header } from "./header";
import { Footer } from "./footer";
import { Reveal, Section } from "./section";
import { Button } from "@/components/ui/button";

/** Simple back button shown at the top of Journal articles. */
export function BackLink({
  to = "/media",
  label = "Back to Journal",
}: {
  to?: string;
  label?: string;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
      <Link
        to={to}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:border-accent-foreground hover:text-accent-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {label}
      </Link>
    </div>
  );
}


export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>
        {children}
        <JournalFooter />
      </main>
      <Footer />
    </>
  );
}




function useJournalEntry() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return JOURNAL[pathname.replace(/\/$/, "")];
}

/** Sources and related reading shown at the end of Journal articles. */
function JournalFooter() {
  const entry = useJournalEntry();
  if (!entry || entry.ownFooter) return null;
  return (
    <>
      {entry.related.length ? (
        <RelatedLinks
          title="Keep reading"
          links={entry.related.map((link) => ({
            label: link.label.charAt(0).toUpperCase() + link.label.slice(1),
            to: link.to,
          }))}
        />
      ) : null}
      {entry.sources.length ? (
        <Sources sources={entry.sources} reviewed={formatDate(entry.updated)} />
      ) : null}
    </>
  );
}

/** Page hero: single H1 and the direct 80 to 120 word answer. */
export function JournalByline() {
  const entry = useJournalEntry();
  if (!entry) return null;
  return (
    <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
      {"Published "}
      <time dateTime={entry.published}>{formatDate(entry.published)}</time>
      {" · Updated\u00A0"}
      <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
      {" · Sláinte Editorial"}
    </p>
  );
}

export function PageHero({
  h1,
  lead,
  intro,
  className,
}: {
  h1: string;
  lead?: string;
  intro: ReactNode;
  className?: string;
}) {
  return (
    <Section className={cn("pt-14 sm:pt-20", className)}>
      <Reveal className="mx-auto max-w-4xl text-center">
        <h1 className="text-4xl font-extrabold leading-[1.02] text-primary sm:text-5xl">{h1}</h1>
        <JournalByline />
        {lead ? (
          <p className="mt-6 text-lg font-extrabold leading-tight text-accent-foreground sm:text-xl">
            {lead}
          </p>
        ) : null}
        <div className="mt-6 space-y-5 text-base leading-snug text-muted-foreground sm:text-lg">
          {intro}
        </div>
      </Reveal>
    </Section>
  );
}

export function Block({
  title,
  children,
  tone = "background",
}: {
  title?: string;
  children: ReactNode;
  tone?: "background" | "card" | "surface";
}) {
  return (
    <Section tone={tone}>
      <Reveal className="mx-auto max-w-4xl text-center">
        {title ? (
          <h2 className="text-3xl font-extrabold leading-[1.05] text-primary sm:text-4xl">
            {title}
          </h2>
        ) : null}
        <div className="mt-6 space-y-5 text-base leading-snug text-muted-foreground sm:text-lg">
          {children}
        </div>
      </Reveal>
    </Section>
  );
}

export function Points({ items }: { items: string[] }) {
  return (
      <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-3xl border border-border bg-card px-6 py-6 text-sm font-bold leading-snug text-primary sm:text-base"
          >
            {item}
          </li>
        ))}
      </ul>
  );
}

export function CardGrid({
  cards,
  columns = 2,
}: {
  cards: { title: string; body: ReactNode; label?: string; icon?: ReactNode }[];
  columns?: 2 | 3 | 4;
}) {
  const cols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  } as const;
  return (
    <div className={`grid gap-6 ${cols[columns]}`}>
      {cards.map((card, index) => (
        <Reveal key={card.title} delay={index * 60}>
          <article className="flex h-full flex-col items-center rounded-[2rem] border border-border bg-card px-8 py-10 text-center">
            {card.icon}
            {card.label ? (
              <p className={`${card.icon ? "mt-2" : ""} text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70 sm:text-sm`}>
                {card.label}
              </p>
            ) : null}
            <h3 className="mt-3 text-xl font-extrabold leading-tight text-primary sm:text-2xl">
              {card.title}
            </h3>
            <p className="mt-4 text-sm leading-snug text-muted-foreground sm:text-base">
              {card.body}
            </p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export function RelatedLinks({
  title = "Related guides",
  links,
}: {
  title?: string;
  links: { label: string; to: string }[];
}) {
  return (
    <Section tone="surface">
      <Reveal className="text-center">
        <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">{title}</h2>
        <ul className="mt-8 flex flex-wrap justify-center gap-4">
          {links.map((link) => (
            <li key={link.to}>
              <a
                href={link.to}
                className="inline-block rounded-full border border-border bg-card px-7 py-4 text-sm font-bold text-primary transition-colors hover:border-accent-foreground hover:text-accent-foreground sm:text-base"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

export function Sources({
  sources,
  reviewed,
}: {
  sources: { label: string; href: string }[];
  reviewed: string;
}) {
  return (
    <Section>
      <Reveal className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Sources</h2>
        <ul className="mt-6 space-y-3 text-sm leading-snug text-muted-foreground sm:text-base">
          {sources.map((source) => (
            <li key={source.href}>
              <a
                className="font-bold text-primary underline"
                href={source.href}
                rel="nofollow noopener"
                target="_blank"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        {reviewed ? (
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Last reviewed: {reviewed}
          </p>
        ) : null}
      </Reveal>
    </Section>
  );
}

export function PageCta({
  title,
  copy,
}: {
  title: string;
  copy?: string;
}) {
  return (
    <Section tone="card">
      <Reveal className="mx-auto max-w-4xl text-center">
        <h2 className="text-4xl font-extrabold leading-[1.02] text-primary sm:text-5xl">{title}</h2>
        {copy ? (
          <p className="mx-auto mt-6 max-w-3xl text-base leading-snug text-muted-foreground sm:text-lg">
            {copy}
          </p>
        ) : null}
        <div className="mt-10 flex flex-col items-center gap-5">
          <Button
            asChild
            className="h-14 rounded-full px-9 text-base font-bold sm:h-14"
          >
            <Link to="/auth">Create your free account</Link>
          </Button>
          <Link
            to="/"
            className="inline-block py-2.5 text-sm font-bold text-muted-foreground underline transition-colors hover:text-primary"
          >
            Back to home
          </Link>
        </div>
      </Reveal>
    </Section>
  );
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return (
    <Section>
      <Reveal className="mx-auto max-w-4xl rounded-[2rem] border border-border bg-surface px-8 py-10 text-center">
        <p className="text-sm leading-snug text-muted-foreground sm:text-base">{children}</p>
      </Reveal>
    </Section>
  );
}
