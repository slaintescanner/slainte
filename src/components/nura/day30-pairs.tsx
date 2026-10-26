import { Link } from "@tanstack/react-router";
import { DAY30_PAIRS, DAY30_SNAPSHOT, day30Gaps, day30Results, day30Score, type Day30Item, type Day30Pair } from "@/lib/day30-examples";
import { ProductScoreView } from "./product-score-view";

const fmt = (n: number | undefined, unit = "g") => (typeof n === "number" ? `${Math.round(n * 10) / 10} ${unit}` : "not available");
const name = (i: Day30Item) => `${i.product.brand} ${i.product.name}`;

function servingOf(pair: Day30Pair, i: Day30Item) {
  if (pair.serving) return pair.serving;
  return Number(/(\d+)\s*g\b/.exec(i.product.name)?.[1] ?? 0);
}

function Card({ pair, item }: { pair: Day30Pair; item: Day30Item }) {
  const n = item.product.nutriments;
  const grams = servingOf(pair, item);
  const k = grams / 100;
  const u = pair.unit === "100ml" ? "ml" : "g";
  return (
    <article aria-label={name(item)} className="min-w-0 rounded-[1.5rem] border border-border bg-card p-4 sm:p-6">
      <p className="text-xl font-extrabold text-primary">{name(item)}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-accent-foreground/80">Label verified{item.product.barcode ? ` · barcode ${item.product.barcode}` : ""}</p>
      <div className="mt-4"><ProductScoreView product={item.product} servingSize={`${grams} ${u}`} preview /></div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm [&_td]:pr-3 [&_th]:pr-3">
          <thead><tr className="border-b border-border text-xs uppercase tracking-[0.12em] text-accent-foreground/80"><th className="py-2">Per</th><th>kcal</th><th>Sugars</th><th>Sat fat</th><th>Salt</th><th>Fibre</th><th>Protein</th></tr></thead>
          <tbody className="text-muted-foreground">
            <tr className="border-b border-border/60"><td className="py-2 font-bold text-primary">100 {u}</td><td>{fmt(n.energyKcal100g, "")}</td><td>{fmt(n.sugars100g)}</td><td>{fmt(n.saturatedFat100g)}</td><td>{fmt(n.salt100g)}</td><td>{fmt(n.fibre100g)}</td><td>{fmt(n.protein100g)}</td></tr>
            {grams ? <tr><td className="py-2 font-bold text-primary">{grams} {u}</td><td>{fmt((n.energyKcal100g ?? NaN) * k, "")}</td><td>{fmt((n.sugars100g ?? NaN) * k)}</td><td>{fmt((n.saturatedFat100g ?? NaN) * k)}</td><td>{fmt((n.salt100g ?? NaN) * k)}</td><td>{n.fibre100g === undefined ? "not available" : fmt(n.fibre100g * k)}</td><td>{n.protein100g === undefined ? "not available" : fmt(n.protein100g * k)}</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground"><strong className="text-foreground">Ingredients:</strong> {item.product.ingredientsText}.</p>
      {item.note ? <p className="mt-2 text-sm text-muted-foreground">{item.note}</p> : null}
      <p className="mt-2 text-xs text-muted-foreground">Source: {item.record}. Scored {DAY30_SNAPSHOT}.</p>
    </article>
  );
}

export function pairVerdict(pair: Day30Pair): string | null {
  if (!pair.a || !pair.b) return null;
  const a = day30Score(pair.a.product);
  const b = day30Score(pair.b.product);
  if (!a || !b) return null;
  const gap = Math.abs(a.score - b.score);
  const lead = `${name(pair.a)} scores ${a.score}/100 (${a.band}), and ${name(pair.b)} scores ${b.score}/100 (${b.band}).`;
  const sugar = (i: Day30Item) => i.product.nutriments.sugars100g ?? 0;
  const diff = `Per ${pair.unit === "100ml" ? "100 ml" : "100 g"}, sugars are ${fmt(sugar(pair.a))} against ${fmt(sugar(pair.b))}, and salt is ${fmt(pair.a.product.nutriments.salt100g)} against ${fmt(pair.b.product.nutriments.salt100g)}.`;
  const size = gap === 0 ? "That's a tie, so neither one wins this round." : gap <= 5 ? `Only ${gap} points apart, so call these close.` : `That's a ${gap}-point gap.`;
  const cross = pair.crossCategory ? " These are different foods for the same slice of toast, not like-for-like swaps." : "";
  return `${lead} ${size} ${diff}${cross}`;
}

export function Day30PairBlock({ id }: { id: string }) {
  const pair = DAY30_PAIRS.find((p) => p.id === id);
  if (!pair) return null;
  const verdict = pairVerdict(pair);
  return (
    <div className="not-prose space-y-6 pt-2">
      {pair.awaiting ? <p className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">{pair.awaiting}</p> : null}
      {pair.a && pair.b ? (
        <div className="grid gap-8">
          <Card pair={pair} item={pair.a} />
          <Card pair={pair} item={pair.b} />
        </div>
      ) : (
        <p className="text-sm font-bold text-primary">Awaiting a verified label.</p>
      )}
      {verdict ? <p className="text-base text-muted-foreground sm:text-lg"><strong className="text-primary">What the scans actually found:</strong> {verdict}</p> : null}
    </div>
  );
}

export function Day30Summary() {
  const results = day30Results();
  const gaps = day30Gaps();
  if (!results.length || !gaps.length) return null;
  const top = [...results].sort((x, y) => y.score - x.score);
  const high = top.filter((r) => r.score === top[0]!.score);
  const low = top.filter((r) => r.score === top[top.length - 1]!.score);
  const big = [...gaps].sort((x, y) => y.gap - x.gap)[0]!;
  const close = [...gaps].sort((x, y) => x.gap - y.gap)[0]!;
  const list = (rs: typeof results) => rs.map((r) => name(r.item)).join(" and ");
  return (
    <div className="not-prose space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
      <h3 className="text-xl font-extrabold text-primary sm:text-2xl">The biggest gap was in {big.pair.title.toLowerCase()}</h3>
      <p>{pairVerdict(big.pair)}{Math.abs((big.pair.a!.product.nutriments.sugars100g ?? 0) - (big.pair.b!.product.nutriments.sugars100g ?? 0)) < 1 ? " With sugars this close, the gap comes from the ingredients and processing parts of the score." : ""}</p>
      <h3 className="text-xl font-extrabold text-primary sm:text-2xl">The closest comparison was {close.pair.title.toLowerCase()}</h3>
      <p>{name(close.pair.a!)} and {name(close.pair.b!)} {close.gap === 0 ? `both scored ${close.a}/100. A tie is a tie.` : `scored ${close.a} and ${close.b}, only ${close.gap} points apart.`} Flavour, price and what you need from the food matter more here than the number.</p>
      <h3 className="text-xl font-extrabold text-primary sm:text-2xl">Highest score in this test</h3>
      <p>{list(high)} at {high[0]!.score}/100 ({high[0]!.band}). That's the top of our {results.length} products, not a claim about the healthiest food in Ireland.</p>
      <h3 className="text-xl font-extrabold text-primary sm:text-2xl">Lowest score in this test</h3>
      <p>{list(low)} at {low[0]!.score}/100 ({low[0]!.band}). A score describes the product under our method. It says nothing about the person who enjoys it now and again.</p>
    </div>
  );
}

export function Day30Board() {
  const rows = DAY30_PAIRS.flatMap((pair) =>
    [pair.a, pair.b].map((item, i) => {
      const s = item ? day30Score(item.product) : null;
      return { key: `${pair.id}${i}`, pair: `${Number(pair.id)}. ${pair.title}`, item: item ? name(item) : "Awaiting a verified label", score: s?.score, band: s?.band };
    }),
  );
  return (
    <div className="not-prose overflow-x-auto rounded-[1.5rem] border border-border bg-card">
      <table className="w-full min-w-[30rem] text-left text-sm sm:text-base">
        <caption className="sr-only">Sláinte Scores for every product in the Day 30 comparison</caption>
        <thead><tr className="border-b border-border text-xs font-extrabold uppercase tracking-[0.12em] text-accent-foreground/80"><th className="px-4 py-3">Comparison</th><th className="px-4 py-3">Product</th><th className="px-4 py-3">Score</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-border/60 last:border-0">
              <td className="px-4 py-3 font-bold text-primary">{r.pair}</td>
              <td className="px-4 py-3 text-muted-foreground">{r.item}</td>
              <td className="px-4 py-3 font-bold text-primary">{r.score === undefined ? "Not scored" : `${r.score}/100 ${r.band}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-3 text-xs text-muted-foreground">Scores calculated {DAY30_SNAPSHOT} with the same rules as a barcode scan. <Link to="/methodology" search={{ category: "food" }} className="font-bold text-primary underline">How the food score works</Link></p>
    </div>
  );
}
