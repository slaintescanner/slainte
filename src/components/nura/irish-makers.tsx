import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import glenisk from "@/assets/makers/glenisk-kefir.webp.asset.json";
import flahavans from "@/assets/packs/flahavans-organic-oats.webp.asset.json";
import odonnells from "@/assets/makers/odonnells-cider-vinegar.webp.asset.json";
import nuvion from "@/assets/makers/nuvion-vanilla.webp.asset.json";
import merryMill from "@/assets/makers/merry-mill-organic.webp.asset.json";
import banor from "@/assets/banor-butter-body-scrub.jpg.asset.json";
import allReal from "@/assets/makers/all-real-choc-sea-salt.webp.asset.json";
import oac from "@/assets/makers/oac-maple-pecan.webp.asset.json";
import emerald from "@/assets/makers/emerald-sea-salt.webp.asset.json";
import supernature from "@/assets/makers/supernature-peanut-cups.webp.asset.json";
import { IrishBadge } from "./irish-badge";
import { Reveal, Section } from "./section";

const makers = [
  { name: "Glenisk", category: "Dairy", pack: "Organic natural kefir", image: glenisk },
  { name: "Flahavan’s", category: "Oats & cereals", pack: "Organic porridge oats", image: flahavans },
  { name: "O’Donnells", category: "Crisps", pack: "Irish cider vinegar & sea salt crisps", image: odonnells },
  { name: "Nuvion Nutrition", category: "Protein", pack: "Vanilla whey protein", image: nuvion },
  { name: "The Merry Mill", category: "Oats", pack: "Organic gluten free porridge oats", image: merryMill },
  { name: "Bánór", category: "Skincare", pack: "Body scrub", image: banor },
  { name: "All Real", category: "Protein bars", pack: "Choc sea salt protein bar", image: allReal },
  { name: "OAC", category: "Snacks", pack: "Maple & toasted pecan protein ball", image: oac },
  { name: "Emerald", category: "Ice cream", pack: "Atlantic sea salt ice cream", image: emerald },
  { name: "Supernature", category: "Treats", pack: "Peanut butter cups", image: supernature },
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
            {makers.map((maker) => (
              <li key={maker.name} className="group relative flex flex-col rounded-[1.5rem] border border-border/40 bg-card/70 p-3 transition-shadow hover:shadow-soft sm:p-4">
                <IrishBadge className="absolute right-2 top-2 z-10 px-2 py-1 text-[10px]" />
                <div className="flex h-40 items-center justify-center pt-6 sm:h-48">
                  <img src={maker.image.url} alt={`${maker.name} ${maker.pack}`} width={280} height={280} loading="lazy" className="max-h-full w-full object-contain transition-transform duration-300 group-hover:-translate-y-1" />
                </div>
                <div className="mt-5 flex flex-1 flex-col text-center">
                  <h3 className="text-base font-extrabold leading-tight text-primary">{maker.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{maker.pack}</p>
                  <span className="mx-auto mt-auto pt-4"><span className="inline-block rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-primary">{maker.category}</span></span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-7 text-center text-xs leading-relaxed text-muted-foreground">The Irish badge identifies the brand. Every product is scored on its own label.</p>
        </Reveal>
      </div>
    </Section>
  );
}