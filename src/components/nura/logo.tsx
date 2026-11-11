import appleMark from "@/assets/slainte-apple-mark.webp";
import { cn } from "@/lib/utils";

export function AppleMark({ className }: { className?: string | undefined }) {
  return (
    <img
      src={appleMark}
      alt=""
      width={128}
      height={128}
      decoding="async"
      aria-hidden="true"
      className={cn("h-8 w-8 object-contain", className)}
    />
  );
}

export function SláinteLogo({
  className,
  markClassName,
  wordClassName,
}: {
  className?: string | undefined;
  markClassName?: string | undefined;
  wordClassName?: string | undefined;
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
        sláinte
      </span>
    </span>
  );
}
