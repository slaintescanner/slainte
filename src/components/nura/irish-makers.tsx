import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { bandFor } from "@/services/score/thresholds";
import { NUVION_VANILLA_SCORE } from "@/services/products/nuvion-vanilla-label";
import glenisk from "@/assets/makers/glenisk-pack.webp.asset.json";
import flahavans from "@/assets/packs/flahavans-organic-oats.webp.asset.json";
import odonnells from "@/assets/makers/odonnells-pack.webp.asset.json";
import nuvion from "@/assets/makers/nuvion-vanilla-pouch.webp.asset.json";
import merryMill from "@/assets/makers/merry-mill-pack.webp.asset.json";
import banor from "@/assets/makers/banor-scrub-jar.webp.asset.json";
import allReal from "@/assets/makers/all-real-pack.webp.asset.json";
import oac from "@/assets/makers/oac-maple-pecan-wrapper.webp.asset.json";
import emerald from "@/assets/makers/emerald-pack.webp.asset.json";
import supernature from "@/assets/makers/supernature-pack.webp.asset.json";
import { IrishBadge } from "./irish-badge";
import { Reveal, Section } from "./section";

// Exact catalogue labels recalculated with rowToProduct and the current food/cosmetic
// scorers. Vanilla Nuvion uses its supplied label, not the Unflavoured score.
// `barcode` is the product page each card opens; null means the exact pack is not
// in the catalogue yet, so its card stays static.
const makers = [
  { name: "Glenisk", category: "Dairy", pack: "Organic\nNatural Kefir", image: glenisk, score: 90, barcode: "0299001000058" },
  { name: "Flahavan’s", category: "Oats & cereals", pack: "Organic\nPorridge Oats", image: flahavans, score: 92, barcode: "5099801003018" },
  { name: "O’Donnells", category: "Crisps", pack: "Salt & Vinegar\nCrisps", image: odonnells, score: 50, barcode: "5011096005898" },
  { name: "Nuvion Nutrition", category: "Protein", pack: "Vanilla\nWhey Protein", image: nuvion, score: NUVION_VANILLA_SCORE, barcode: null },
  { name: "The Merry Mill", category: "Oats", pack: "Organic Gluten Free\nPorridge Oats", image: merryMill, score: 92, barcode: "2000000000077" },
  { name: "Bánór", category: "Skincare", pack: "Butter\nBody Scrub", image: banor, score: 91, barcode: "2000000000503" },
  { name: "All Real", category: "Protein bars", pack: "Choc Sea Salt\nProtein Bar", image: allReal, score: 74, barcode: "5391528850020" },
  { name: "OAC", category: "Snacks", pack: "Maple & Pecan\nProtein Ball", image: oac, score: 74, barcode: null },
  { name: "Emerald", category: "Ice cream", pack: "Atlantic Sea Salt\nIce Cream", image: emerald, score: 63, barcode: "0299001000072" },
  { name: "Supernature", category: "Treats", pack: "Peanut Butter\nCups", image: supernature, score: 57, barcode: "5391534340027" },
];

export function IrishMakers() {
  return (
    <Section id="irish-makers" className="pt-0 sm:pt-0">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-border/60 bg-linear-to-br from-card via-background to-surface px-5 py-10 sm:px-10 sm:py-14">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Irish makers</p>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h2 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-primary sm:text-5xl">
                Discover the makers behind <span className="rounded-xl bg-accent/20 px-2 box-decoration-clone">Irish products</span>
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Familiar favourites and smaller Irish brands, from your breakfast bowl to your bathroom shelf.
              </p>
            </div>
            <Link to="/scan" className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90">
              Scan an Irish product <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal className="mt-10">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" aria-label="Irish makers and their products">
            {makers.map((maker) => {
              const card = (
                <>
                  <IrishBadge className="absolute right-2 top-2 z-10 px-2 py-1 text-[10px]" />
                  <div className="flex h-40 items-center justify-center pt-6 sm:h-48">
                    <img src={maker.image.url} alt={`${maker.name} ${maker.pack}`} width={280} height={280} loading="lazy" className="max-h-full w-full object-contain transition-transform duration-300 group-hover:-translate-y-1" />
                  </div>
                  <div className="mt-5 flex flex-1 flex-col text-center">
                    <h3 className="text-base font-extrabold leading-tight text-primary">{maker.name}</h3>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">{maker.pack}</p>
                    <div className="mt-4 flex justify-center">
                      {maker.score === null ? (
                        <span className="rounded-full bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground" title="The exact vanilla label is needed before this product can be scored">Label needed</span>
                      ) : (
                        <span className={`inline-flex flex-wrap items-center justify-center gap-x-1.5 rounded-full px-3 py-2 ${bandFor(maker.score).soft} ${bandFor(maker.score).text}`} aria-label={`${maker.score} out of 100, ${bandFor(maker.score).band}`}>
                          <span className="text-lg font-extrabold leading-none">{maker.score}<span className="text-xs font-medium">/100</span></span>
                          <span className="text-xs font-bold">{bandFor(maker.score).band}</span>
                        </span>
                      )}
                    </div>
                    <span className="mx-auto mt-auto pt-4"><span className="inline-block rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-primary">{maker.category}</span></span>
                  </div>
                </>
              );

              return (
                <li key={maker.name} className="group relative flex flex-col rounded-[1.5rem] border border-border/40 bg-card/70 p-3 transition-shadow hover:shadow-soft sm:p-4">
                  {maker.barcode ? (
                    <Link
                      to="/product/$barcode"
                      params={{ barcode: maker.barcode }}
                      className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      aria-label={`${maker.name} ${maker.pack.replace("\n", " ")}, ${maker.score} out of 100, ${bandFor(maker.score).band}. Open its full breakdown.`}
                    >
                      {card}
                    </Link>
                  ) : (
                    card
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-7 text-center text-xs leading-relaxed text-muted-foreground">The Irish badge identifies the brand. Scores use each product’s own label. Bánór uses our skincare method. Tap a product to open its full breakdown.</p>
        </Reveal>
      </div>
    </Section>
  );
}
