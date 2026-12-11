import { cn } from "@/lib/utils";
import myprotein from "@/assets/fitness-nutrition/logos/myprotein.png.asset.json";
import optimumNutrition from "@/assets/fitness-nutrition/logos/optimum-nutrition.png.asset.json";
import appliedNutrition from "@/assets/fitness-nutrition/logos/applied-nutrition.png.asset.json";
import bulk from "@/assets/fitness-nutrition/logos/bulk.png.asset.json";
import solgar from "@/assets/fitness-nutrition/logos/solgar.png.asset.json";
import vitabiotics from "@/assets/fitness-nutrition/logos/vitabiotics.png.asset.json";
import reviveActive from "@/assets/fitness-nutrition/logos/revive-active.png.asset.json";
import sevenSeas from "@/assets/fitness-nutrition/logos/seven-seas.png.asset.json";
import kinetica from "@/assets/fitness-nutrition/logos/kinetica.png.asset.json";
import nuvion from "@/assets/fitness-nutrition/logos/nuvion.png.asset.json";

const logos = [
  { name: "Myprotein", image: myprotein, width: 325, height: 160 },
  { name: "Optimum Nutrition", image: optimumNutrition, width: 480, height: 103 },
  { name: "Applied Nutrition", image: appliedNutrition, width: 404, height: 160 },
  { name: "Bulk", image: bulk, width: 480, height: 149 },
  { name: "Solgar", image: solgar, width: 267, height: 160 },
  { name: "Vitabiotics", image: vitabiotics, width: 318, height: 115 },
  { name: "Revive Active", image: reviveActive, width: 398, height: 160 },
  { name: "Seven Seas", image: sevenSeas, width: 193, height: 140 },
  { name: "Kinetica", image: kinetica, width: 285, height: 141 },
  { name: "Nuvion Nutrition", image: nuvion, width: 68, height: 160 },
];

function LogoList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className={cn("flex shrink-0 items-center", duplicate && "fitness-logo-duplicate")}
    >
      {logos.map((logo) => (
        <li key={logo.name} className="shrink-0 px-8 sm:px-14">
          <img
            src={logo.image.url}
            alt={duplicate ? "" : logo.name}
            width={logo.width}
            height={logo.height}
            loading="eager"
            decoding="async"
            className="h-7 w-auto object-contain opacity-60 sm:h-9"
          />
        </li>
      ))}
    </ul>
  );
}

export function FitnessBrandLogos() {
  return (
    <section aria-label="Supplement and sports nutrition brands" className="bg-background py-4 sm:py-6" data-testid="fitness-brand-logos">
      <div className="fitness-logo-viewport overflow-hidden py-2 sm:py-3">
        <div className="fitness-logo-track flex w-max">
          <LogoList />
          <LogoList duplicate />
        </div>
      </div>
    </section>
  );
}
