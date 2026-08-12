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
    <section id={id} className={cn("px-5 py-24 sm:px-8 sm:py-32", tones[tone], className)}>
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
}) {
  return (
    <Reveal className="mx-auto max-w-4xl text-center">
      {eyebrow ? (
        <p className="text-base font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70 sm:text-lg">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-4 text-5xl font-extrabold leading-[1.02] text-primary sm:text-7xl">
        {title}
      </h2>
      {copy ? (
        <p className="mx-auto mt-6 max-w-3xl text-2xl leading-snug text-muted-foreground sm:text-3xl">
          {copy}
        </p>
      ) : null}
    </Reveal>
  );
}
