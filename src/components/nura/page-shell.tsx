import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { WaitlistProvider, useWaitlist } from "./waitlist-context";
import { WaitlistDialog } from "./waitlist-dialog";
import { Header } from "./header";
import { Footer } from "./footer";
import { Reveal, Section } from "./section";
import { Button } from "@/components/ui/button";
import type { Crumb } from "@/lib/seo";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <WaitlistProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <WaitlistDialog />
    </WaitlistProvider>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-10">
      <ol className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-base font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-lg">
        {crumbs.map((crumb, index) => (
          <li key={crumb.to} className="flex items-center gap-3">
            {index > 0 ? <span aria-hidden>/</span> : null}
            {index === crumbs.length - 1 ? (
              <span className="text-accent-foreground">{crumb.label}</span>
            ) : (
              <a href={crumb.to} className="transition-colors hover:text-primary">
                {crumb.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page hero: breadcrumb, single H1, and the direct 80 to 120 word answer. */
export function PageHero({
  crumbs,
  h1,
  lead,
  intro,
}: {
  crumbs: Crumb[];
  h1: string;
  lead?: string;
  intro: ReactNode;
}) {
  return (
    <Section className="pt-14 sm:pt-20">
      <Breadcrumbs crumbs={crumbs} />
      <Reveal className="mx-auto max-w-4xl text-center">
        <h1 className="text-5xl font-extrabold leading-[1.02] text-primary sm:text-7xl">{h1}</h1>
        {lead ? (
          <p className="mt-8 text-3xl font-extrabold leading-tight text-accent-foreground sm:text-4xl">
            {lead}
          </p>
        ) : null}
        <div className="mt-8 space-y-6 text-2xl leading-snug text-muted-foreground sm:text-3xl">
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
          <h2 className="text-4xl font-extrabold leading-[1.05] text-primary sm:text-6xl">
            {title}
          </h2>
        ) : null}
        <div className="mt-8 space-y-6 text-2xl leading-snug text-muted-foreground sm:text-3xl">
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
          className="rounded-3xl border border-border bg-card px-6 py-6 text-xl font-bold leading-snug text-primary sm:text-2xl"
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
  cards: { title: string; body: string; label?: string }[];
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
            {card.label ? (
              <p className="text-base font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70 sm:text-lg">
                {card.label}
              </p>
            ) : null}
            <h3 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
              {card.title}
            </h3>
            <p className="mt-4 text-xl leading-snug text-muted-foreground sm:text-2xl">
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
        <h2 className="text-4xl font-extrabold text-primary sm:text-6xl">{title}</h2>
        <ul className="mt-10 flex flex-wrap justify-center gap-4">
          {links.map((link) => (
            <li key={link.to}>
              <a
                href={link.to}
                className="inline-block rounded-full border border-border bg-card px-7 py-4 text-xl font-bold text-primary transition-colors hover:border-accent-foreground hover:text-accent-foreground sm:text-2xl"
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
        <ul className="mt-6 space-y-3 text-xl leading-snug text-muted-foreground sm:text-2xl">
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
        <p className="mt-8 text-lg font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Last reviewed: {reviewed}
        </p>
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
  const { openWaitlist } = useWaitlist();
  return (
    <Section tone="card">
      <Reveal className="mx-auto max-w-4xl text-center">
        <h2 className="text-5xl font-extrabold leading-[1.02] text-primary sm:text-7xl">{title}</h2>
        {copy ? (
          <p className="mx-auto mt-6 max-w-3xl text-2xl leading-snug text-muted-foreground sm:text-3xl">
            {copy}
          </p>
        ) : null}
        <div className="mt-10 flex flex-col items-center gap-5">
          <Button
            onClick={openWaitlist}
            className="h-16 rounded-full px-12 text-2xl font-bold sm:h-20 sm:px-16 sm:text-3xl"
          >
            Join the waitlist
          </Button>
          <Link
            to="/"
            className="text-xl font-bold text-muted-foreground underline transition-colors hover:text-primary sm:text-2xl"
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
        <p className="text-xl leading-snug text-muted-foreground sm:text-2xl">{children}</p>
      </Reveal>
    </Section>
  );
}
