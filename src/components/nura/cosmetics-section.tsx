import { Info } from "lucide-react";
import softsoapImage from "@/assets/softsoap-hand-soap.jpg.asset.json";
import { useCountUp } from "@/hooks/use-reveal";
import { PhoneMockup } from "./phone-mockup";
import { Reveal, Section, SectionHeading } from "./section";

/**
 * Real Softsoap Liquid Hand Soap label, scored by the Sláinte cosmetic
 * ingredient path: 20 / 100, Bad. Nothing here is invented.
 */
const ingredients: Array<{ name: string; risk: string; dot: string; text: string }> = [
  { name: "BHT", risk: "High risk", dot: "bg-risk-high", text: "text-risk-high" },
  { name: "Fragrance", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "Cocamide MEA", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "Ext. Violet 2", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "Cocamidopropyl betaine", risk: "Low risk", dot: "bg-risk-low", text: "text-risk-low" },
  { name: "Tetrasodium EDTA", risk: "Low risk", dot: "bg-risk-low", text: "text-risk-low" },
  { name: "PEG-18 glyceryl oleate", risk: "Low risk", dot: "bg-risk-low", text: "text-risk-low" },
  { name: "Citric acid", risk: "No risk", dot: "bg-risk-free", text: "text-risk-free" },
];

function CosmeticScreen() {
  const { ref, value } = useCountUp(20, 900);
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <div className="flex items-center gap-3">
        <div className="flex h-[74px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] border border-border bg-card">
          <img
            src={softsoapImage.url}
            alt="Softsoap liquid hand soap pump bottle"
            className="h-full w-full object-contain p-0.5"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold leading-tight text-primary">
            Liquid Hand Soap
          </p>
          <p className="text-[9px] font-bold text-muted-foreground">Softsoap</p>
          <p className="mt-1.5 flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-risk-high" aria-hidden />
            <span ref={ref} className="text-base font-extrabold leading-none text-primary tabular-nums">
              {value}
            </span>
            <span className="text-[9px] font-bold text-muted-foreground">/100</span>
            <span className="text-[9px] font-extrabold text-risk-high">Bad</span>
          </p>
        </div>
      </div>

      <h4 className="mt-3 text-[10px] font-extrabold text-primary">Ingredients</h4>
      <div className="mt-1">
        {ingredients.map((item) => (
          <div
            key={item.name}
            className="grid grid-cols-[1fr_12px] items-center gap-2 border-b border-border py-1.5 last:border-0"
          >
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold leading-tight text-primary">
                {item.name}
              </p>
              <p className={`mt-0.5 flex items-center gap-1 text-[8px] font-bold ${item.text}`}>
                <span className={`size-1.5 rounded-full ${item.dot}`} aria-hidden />
                {item.risk}
              </p>
            </div>
            <Info className="size-3 text-muted-foreground" aria-hidden />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CosmeticsSection() {
  return (
    <Section>
      <SectionHeading
        title="Not just food."
        copy="Scan a hand wash, a shampoo or a body wash and Sláinte reads the label the same way, ingredient by ingredient."
      />
      <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="flex justify-center">
          <PhoneMockup className="max-w-[290px]">
            <CosmeticScreen />
          </PhoneMockup>
        </Reveal>
        <Reveal delay={120}>
          <div className="space-y-4">
            <p className="text-lg font-extrabold leading-snug text-primary sm:text-xl">
              This everyday hand soap scores 20 out of 100.
            </p>
            <p className="text-sm leading-snug text-muted-foreground sm:text-base">
              It contains BHT, a synthetic antioxidant flagged as a suspected endocrine disruptor,
              plus undeclared fragrance and a synthetic dye that does nothing for your skin.
            </p>
            <p className="text-sm leading-snug text-muted-foreground sm:text-base">
              Every ingredient is listed with its own risk level, and you can tap any one of them to
              see exactly why it is rated that way.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
