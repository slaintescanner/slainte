import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";
import type { ReactNode } from "react";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string | undefined;
  delay?: number;
}) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn("reveal", shown && "reveal-in", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function Section({
  children,
  className,
  tone = "background",
  id,
}: {
  children: ReactNode;
  className?: string | undefined;
  tone?: "background" | "card" | "surface";
  id?: string;
}) {
  const tones = {
    background: "bg-background",
    card: "bg-card",
    surface: "bg-surface",
  } as const;

  return (
    <section id={id} className={cn("px-5 py-20 sm:px-8 sm:py-28", tones[tone], className)}>
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-foreground/70">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-3 text-4xl font-extrabold text-primary sm:text-5xl">{title}</h2>
      {copy ? (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{copy}</p>
      ) : null}
    </Reveal>
  );
}
