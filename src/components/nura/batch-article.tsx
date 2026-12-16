import { Fragment, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ArticleFaq, ArticleImage, Takeaways } from "./article";
import { BackLink, PageHero, PageShell } from "./page-shell";
import { Reveal, Section } from "./section";
import { Button } from "@/components/ui/button";
import { batchImage, type BatchArticle, type BatchBlock } from "@/lib/journal-batch";
import { DayScoreExamples } from "./day-score-examples";
import { Day30Board, Day30PairBlock, Day30Summary } from "./day30-pairs";
import { JournalComparisonVisual } from "./journal-comparison-visual";
import { HealthHaloScores } from "./journal-health-halo-scores";

type Group = { title?: string; blocks: BatchBlock[] };

const tones = ["background", "card", "surface"] as const;
const prose =
  "space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg [&_h3]:pt-4 [&_h3]:text-xl [&_h3]:font-extrabold [&_h3]:leading-tight [&_h3]:text-primary [&_h3]:sm:text-2xl [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6";

function Flow({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-col items-stretch gap-2 py-2 sm:flex-row sm:flex-wrap sm:items-center">
      {steps.map((step, i) => (
        <Fragment key={step}>
          <span className="rounded-2xl border border-border bg-background px-4 py-3 text-center text-sm font-bold text-primary">
            {step}
          </span>
          {i < steps.length - 1 ? (
            <ArrowRight className="mx-auto h-4 w-4 shrink-0 rotate-90 text-accent-foreground sm:mx-0 sm:rotate-0" aria-hidden />
          ) : null}
        </Fragment>
      ))}
    </div>
  );
}

function Table({ rows }: { rows: string[][] }) {
  const [head, ...body] = rows;
  return (
    <div className="overflow-x-auto rounded-[1.5rem] border border-border bg-card">
      <table className="w-full min-w-[30rem] border-collapse text-left text-sm sm:text-base">
        <thead>
          <tr className="border-b border-border">
            {(head ?? []).map((h, i) => (
              <th key={i} scope="col" className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-accent-foreground/80">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r} className="border-b border-border/60 last:border-0">
              {row.map((cell, i) => (
                <td key={i} className={i === 0 ? "px-4 py-3 font-bold text-primary" : "px-4 py-3 text-muted-foreground"}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InlineText({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return <Fragment key={i}>{part}</Fragment>;
    const [, label, href] = match;
    if (!href) return <Fragment key={i}>{label}</Fragment>;
    const local = href.startsWith("https://tryslainte.com") ? href.slice("https://tryslainte.com".length) || "/scan" : href;
    return local.startsWith("/") ? <Link key={i} to={local} className="font-bold text-primary underline">{label}</Link> : <a key={i} href={local} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline">{label}</a>;
  })}</>;
}

function renderBlock(block: BatchBlock, key: number): ReactNode {
  switch (block.t) {
    case "h3":
      return <h3 key={key}>{block.x}</h3>;
    case "p":
      return <p key={key}><InlineText text={block.x} /></p>;
    case "ul":
      return (
        <ul key={key}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "table":
      return <Table key={key} rows={block.rows} />;
    case "flow":
      return <Flow key={key} steps={block.steps} />;
    case "cta":
      return (
        <div key={key} className="pt-2">
          <Button asChild className="h-auto min-h-12 max-w-full whitespace-normal rounded-full px-7 py-3 text-center font-bold">
            <Link to={block.to}>{block.x}</Link>
          </Button>
        </div>
      );
    case "scores":
      if (block.key.startsWith("pack-")) return <HealthHaloScores key={key} id={block.key} />;
      if (block.key === "day30-summary") return <Day30Summary key={key} />;
      if (block.key === "day30-board") return <Day30Board key={key} />;
      if (block.key.startsWith("day30-")) return <Day30PairBlock key={key} id={block.key.slice(6)} />;
      return <DayScoreExamples key={key} id={block.key} />;
    case "image":
      return (
        <figure key={key} className="space-y-3">
          <img
            src={block.src}
            alt={block.alt}
            width={1440}
            height={840}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-2xl"
          />
          <figcaption className="text-sm leading-relaxed text-muted-foreground">
            <InlineText text={block.caption} />
          </figcaption>
        </figure>
      );
    case "visual":
      return <JournalComparisonVisual key={key} title={block.title} items={block.items} caption={block.caption} />;
    default:
      return null;
  }
}

export function BatchArticleView({ article }: { article: BatchArticle }) {
  const groups: Group[] = [{ blocks: [] }];
  for (const block of article.blocks) {
    if (block.t === "h2") groups.push({ title: block.x, blocks: [] });
    else groups.at(-1)?.blocks.push(block);
  }
  const intro = groups[0];
  if (!intro) return null;
  const sections = groups.slice(1);
  const introText = intro.blocks.filter((b) => b.t === "p").slice(0, 2);
  const introRest = intro.blocks.slice(introText.length);
  const hero = batchImage(article);

  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={article.h1}
        intro={introText.map((b, i) => (
          <p key={i}>{"x" in b ? <InlineText text={b.x} /> : null}</p>
        ))}
      />
      {hero ? <ArticleImage src={hero} alt={article.heroAlt?.split(";")[0] ?? `Illustration for ${article.h1}`} {...(article.heroCaption ? { caption: article.heroCaption } : {})} eager ratio={article.heroSrc ? "aspect-[3/2]" : "aspect-[40/21]"} /> : null}
      {introRest.length ? (
        <Section>
          <Reveal className={`mx-auto max-w-3xl ${prose}`}>{introRest.map(renderBlock)}</Reveal>
        </Section>
      ) : null}
      {sections.map((group, i) => (
        <Section key={group.title} tone={tones[i % tones.length] ?? "background"}>
          <Reveal className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-extrabold leading-[1.08] text-primary sm:text-4xl">{group.title}</h2>
            <div className={`mt-6 ${prose}`}>{group.blocks.map(renderBlock)}</div>
          </Reveal>
        </Section>
      ))}
      {article.faq.length ? <ArticleFaq items={article.faq} /> : null}
      {article.short.length ? <Takeaways items={article.short} /> : null}
    </PageShell>
  );
}
