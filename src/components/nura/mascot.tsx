import { cn } from "@/lib/utils";
import broccoliDown from "@/assets/mascot-broccoli-down.png.asset.json";
import appleBuddy from "@/assets/mascot-apple.png.asset.json";
import carrotBuddy from "@/assets/mascot-carrot.png.asset.json";
import bottleBuddy from "@/assets/mascot-bottle.png.asset.json";

const characters = {
  broccoli: { url: broccoliDown.url, alt: "Broccoli character pointing down" },
  apple: { url: appleBuddy.url, alt: "Apple character pointing" },
  carrot: { url: carrotBuddy.url, alt: "Carrot character pointing" },
  bottle: { url: bottleBuddy.url, alt: "Water bottle character giving a thumbs up" },
} as const;

export type MascotName = keyof typeof characters;

export function Mascot({
  character,
  bubble,
  bubbleSide = "right",
  connector = false,
  size = 96,
  flip = false,
  className,
}: {
  character: MascotName;
  bubble?: string;
  bubbleSide?: "left" | "right";
  connector?: boolean;
  size?: number;
  flip?: boolean;
  className?: string | undefined;
}) {
  const entry = characters[character];

  return (
    <div aria-hidden="true" className={cn("pointer-events-none select-none", className)}>
      <div className={cn("flex items-start gap-3", bubbleSide === "left" && "flex-row-reverse")}>
        <div className="flex shrink-0 flex-col items-center">
          <img
            src={entry.url}
            alt=""
            loading="lazy"
            width={size}
            height={size}
            style={{ width: size, height: size }}
            className={cn("slainte-mascot-float object-contain", flip && "-scale-x-100")}
          />
          <span className="h-1.5 w-1/3 rounded-full bg-primary/10 blur-[2px]" />
          {connector ? (
            <span className="mt-1 block h-12 w-0 border-l-2 border-dashed border-accent/50 sm:h-14" />
          ) : null}
        </div>

        {bubble ? (
          <span className="mt-6 rounded-2xl rounded-bl-sm bg-card px-3.5 py-2 text-xs font-bold leading-snug text-primary shadow-soft ring-1 ring-border sm:text-sm">
            {bubble}
          </span>
        ) : null}
      </div>
    </div>
  );
}
