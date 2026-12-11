import { Reveal, Section } from "./section";
import lidlBrioche from "@/assets/packs/lidl-deluxe-brioche-buns.webp.asset.json";
import brennansWholemeal from "@/assets/packs/brennans-wholemeal.webp.asset.json";
import mccambridge from "@/assets/packs/mccambridge-spelt.webp.asset.json";
import gallaghers from "@/assets/packs/gallaghers-multigrain.webp.asset.json";
import irishPrideWholemeal from "@/assets/packs/irishpride-wholemeal.webp.asset.json";
import brennansSourdough from "@/assets/packs/brennans-sourdough.webp.asset.json";

const alternatives = [
  { name: "McCambridge Spelt Bread", score: 74, img: mccambridge.url },
  { name: "Gallagher's Bakehouse Rustic Multigrain Loaf", score: 74, img: gallaghers.url },
  { name: "Irish Pride Wholemeal Bread", score: 74, img: irishPrideWholemeal.url },
  { name: "Brennans White Sourdough", score: 73, img: brennansSourdough.url },
];

function ScorePill({ score, band = "Good", tone = "amber" }: { score: number; band?: string; tone?: "amber" | "red" | "green" }) {
  const colours = {
    amber: "bg-amber-100 text-amber-500",
    red: "bg-risk-high/10 text-risk-high",
    green: "bg-surface text-primary",
  };
  return (
    <span className={`inline-flex shrink-0 items-baseline whitespace-nowrap gap-1 rounded-2xl px-4 py-1.5 font-extrabold ${colours[tone]}`}>
      <span className="text-2xl">{score}</span>
      <span className="text-xs">/100</span>
      <span className="text-sm">• {band}</span>
    </span>
  );
}

function Chip({ children, tone }: { children: string; tone: "red" | "green" }) {
  return (
    <span
      className={`rounded-full px-4 py-1.5 text-sm font-bold text-primary ${tone === "red" ? "bg-red-50" : "bg-surface"}`}
    >
      {children}
    </span>
  );
}

export function BreadCompare() {
  return (
    <Section>
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold text-primary sm:text-5xl">
          Comparetwo products in seconds
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-muted-foreground">
          Two loaves can look similar on the shelf. See what sets them apart before you buy.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-8">
        <Reveal>
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <div className="flex flex-col items-center gap-3">
              <div>
                <ScorePill score={24} band="Bad" tone="red" />
              </div>
              <img src={lidlBrioche.url} alt="Lidl Deluxe Brioche Burger Buns" loading="lazy" width={772} height={580} className="mt-10 w-52 object-contain sm:w-64" />
              <span className="max-w-64 text-center font-bold text-primary">Lidl Deluxe Brioche Burger Buns</span>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <div className="flex flex-col items-center gap-3">
              <div>
                <ScorePill score={75} band="Excellent" tone="green" />
              </div>
              <img src={brennansWholemeal.url} alt="Brennans Irish Wholemeal Bread" loading="lazy" width={640} height={272} className="mt-12 w-44 object-contain sm:w-64" />
            </div>
            <div className="flex flex-col items-start gap-3">
              <Chip tone="green">Wholemeal wheat flour</Chip>
              <Chip tone="green">6.5 g fibre per 100 g</Chip>
              <Chip tone="green">6 listed ingredients</Chip>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <h2 className="mt-24 text-center text-3xl font-extrabold text-primary sm:text-5xl">
          Find a <span className="rounded-2xl bg-surface px-3">higher-scoring alternative</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-muted-foreground">
          Explore more breads and compare their Sláinte Scores, ingredients and nutrition.
        </p>
      </Reveal>

      <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {alternatives.map((b) => (
          <li key={b.name} className="flex flex-col items-center text-center">
            <ScorePill score={b.score} />
            <img src={b.img} alt={b.name} loading="lazy" width={640} height={300} className="mt-4 h-28 w-full max-w-[14rem] object-contain" />
            <span className="mt-4 max-w-[13rem] font-bold leading-snug text-primary">{b.name}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
