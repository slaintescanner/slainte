import appleAsset from "@/assets/nura-apple.png.asset.json";
import { cn } from "@/lib/utils";

export function AppleMark({ className }: { className?: string }) {
  return (
    <img
      src={appleAsset.url}
      alt=""
      aria-hidden="true"
      className={cn("h-8 w-8 object-contain", className)}
    />
  );
}

export function NuraLogo({
  className,
  markClassName,
  wordClassName,
}: {
  className?: string;
  markClassName?: string;
  wordClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <AppleMark className={markClassName} />
      <span
        className={cn(
          "text-2xl font-extrabold lowercase tracking-tight text-primary",
          wordClassName,
        )}
      >
        nura
      </span>
    </span>
  );
}
