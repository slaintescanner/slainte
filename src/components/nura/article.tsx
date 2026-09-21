import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Reveal, Section } from "./section";
import { bandFor } from "@/services/score/thresholds";

/** A full-width illustration or photograph inside an article. */
export function ArticleImage({
  src,
  alt,
  caption,
  eager = false,
  ratio = "aspect-[16/9]",
}: {
  src: string;
  alt: string;
  caption?: string;
  eager?: boolean;
  ratio?: string;
}) {
  return (
    <figure className="mx-auto max-w-4xl px-2 py-8">
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        width={1536}
        height={960}
        className={`${ratio} w-full rounded-[2rem] border border-border object-cover`}
      />
      {caption ? (
        <figcaption className="mt-4 text-center text-sm leading-snug text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Long-form article prose with left-aligned paragraphs, headings and lists. */
export function Prose({
  title,
  id,
  children,
  tone = "background",
}: {
  title?: string;
  id?: string;
  children: ReactNode;
  tone?: "background" | "card" | "surface";
}) {
  return (
    <Section tone={tone}>
      <Reveal className="mx-auto max-w-3xl">
        {title ? (
          <h2
            id={id}
            className="text-3xl font-extrabold leading-[1.08] text-primary sm:text-4xl"
          >
            {title}
          </h2>
        ) : null}
        <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg [&_h3]:pt-4 [&_h3]:text-xl [&_h3]:font-extrabold [&_h3]:leading-tight [&_h3]:text-primary [&_h3]:sm:text-2xl [&_li]:leading-relaxed [&_strong]:font-bold [&_strong]:text-primary [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          {children}
        </div>
      </Reveal>
    </Section>
  );
}

/** A simple data table for label figures and reference values. */
export function DataTable({
  caption,
  headers,
  rows,
  note,
}: {
  caption?: string;
  headers: string[];
  rows: (string | number)[][];
  note?: string;
}) {
  return (
    <Section>
      <Reveal className="mx-auto max-w-4xl">
        {caption ? (
          <h3 className="text-xl font-extrabold leading-tight text-primary sm:text-2xl">
            {caption}
          </h3>
        ) : null}
        <div className="mt-5 overflow-x-auto rounded-[2rem] border border-border bg-card">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-border">
                {headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="px-5 py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-accent-foreground/80 sm:text-sm"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row[0])} className="border-b border-border/60 last:border-0">
                  {row.map((cell, index) => (
                    <td
                      key={index}
                      className={
                        index === 0
                          ? "px-5 py-4 font-bold text-primary"
                          : "px-5 py-4 tabular-nums text-muted-foreground"
                      }
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {note ? (
          <p className="mt-4 text-sm leading-snug text-muted-foreground">{note}</p>
        ) : null}
      </Reveal>
    </Section>
  );
}

/**
 * A real product referenced in an article: real packshot, real label figures
 * and the score the Sláinte engine produced for that barcode.
 */
export function ProductExample({
  image,
  alt,
  name,
  brand,
  score,
  facts,
  note,
}: {
  image: { url: string };
  alt: string;
  name: string;
  brand: string;
  score?: number;
  facts: string[];
  note?: string;
}) {
  const tier = score === undefined ? null : bandFor(score);
  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-4xl">
        <article className="flex flex-col items-center gap-8 rounded-[2rem] border border-border bg-card p-6 sm:flex-row sm:items-start sm:p-8">
          <div className="flex h-[132px] w-[132px] shrink-0 items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-background p-3">
            <img src={image.url} alt={alt} loading="lazy" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/70">
              {brand}
            </p>
            <h3 className="mt-2 text-xl font-extrabold leading-tight text-primary sm:text-2xl">
              {name}
            </h3>
            {tier ? (
              <p className="mt-3 flex items-baseline justify-center gap-2 sm:justify-start">
                <span className={`text-4xl font-extrabold tabular-nums ${tier.text}`}>{score}</span>
                <span className="text-sm font-bold text-muted-foreground">/ 100</span>
                <span className={`text-sm font-extrabold uppercase tracking-[0.16em] ${tier.text}`}>
                  {tier.band}
                </span>
              </p>
            ) : null}
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            {note ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {note}
              </p>
            ) : null}
          </div>
        </article>
      </Reveal>
    </Section>
  );
}

/** Closing summary of the article's practical points. */
export function Takeaways({ items }: { items: string[] }) {
  return (
    <Section tone="card">
      <Reveal className="mx-auto max-w-3xl">
        <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">The short version</h2>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li
              key={item}
              className="rounded-3xl border border-border bg-background px-6 py-5 text-base font-bold leading-snug text-primary sm:text-lg"
            >
              {item}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

/** A colourful, numbered summary for practical sequences inside an article. */
export function QuickSteps({
  title,
  items,
}: {
  title: string;
  items: { title: string; body: string }[];
}) {
  const tones = [
    "bg-risk-free/10 text-risk-free",
    "bg-risk-low/15 text-risk-low",
    "bg-risk-moderate/10 text-risk-moderate",
    "bg-risk-high/10 text-risk-high",
  ];

  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
          {title}
        </h2>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <article key={item.title} className="rounded-[2rem] border border-border bg-card p-6">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold ${tones[index % tones.length]}`}
              >
                {index + 1}
              </span>
              <h3 className="mt-5 text-xl font-extrabold leading-tight text-primary">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{item.body}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

/** Visible questions and answers paired with matching FAQ structured data at route level. */
export function ArticleFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Section tone="card">
      <Reveal className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
            <CircleHelp className="h-5 w-5" aria-hidden />
          </span>
          <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Frequently asked questions</h2>
        </div>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {items.map((item) => (
            <article key={item.q} className="py-7">
              <h3 className="text-lg font-extrabold leading-tight text-primary sm:text-xl">{item.q}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.a}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
