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
      <div className={cn("flex items-center gap-3", bubbleSide === "left" && "flex-row-reverse")}>
        <div className="relative shrink-0">
          <img
            src={entry.url}
            alt=""
            loading="lazy"
            width={size}
            height={size}
            style={{ width: size, height: size }}
            className={cn("slainte-mascot-float object-contain", flip && "-scale-x-100")}
          />
          <span
            className="absolute inset-x-2 -bottom-1 h-2 rounded-full bg-primary/10 blur-[3px]"
            style={{ animation: "none" }}
          />
        </div>

        {bubble ? (
          <span className="rounded-2xl rounded-bl-sm bg-card px-3.5 py-2 text-xs font-bold leading-snug text-primary shadow-soft ring-1 ring-border sm:text-sm">
            {bubble}
          </span>
        ) : null}
      </div>

      {connector ? (
        <span className="mx-auto mt-1 block h-14 w-px border-l-2 border-dashed border-accent/60 sm:h-16" />
      ) : null}
    </div>
  );
}
