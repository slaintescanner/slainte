import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SláinteLogo } from "@/components/nura/logo";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <Link to="/" aria-label="Sláinte home">
        <SláinteLogo />
      </Link>
      <h1 className="mt-10 text-3xl font-extrabold text-primary sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>
      <div className="mt-12 space-y-10 text-[15px] leading-[1.8] text-muted-foreground [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-bold [&_h3]:text-foreground [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
        {children}
      </div>
      <Link to="/" className="mt-14 inline-block text-sm font-bold text-primary">
        Back to home
      </Link>
    </main>
  );
}

export function LegalSection({ heading, id, children }: { heading: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="space-y-3">
      <h2 className="text-xl font-bold text-foreground">{heading}</h2>
      {children}
    </section>
  );
}
