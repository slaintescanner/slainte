import { createFileRoute } from "@tanstack/react-router";
import { bandFor } from "@/services/score/thresholds";

// Public, data-free badge: renders only the score passed in the URL.
const COLOURS: Record<string, string> = {
  Excellent: "#1f7a3a",
  Good: "#6cbf3a",
  Poor: "#f08a24",
  Bad: "#d93a2b",
};

export function scoreCardSvg(score: number): string {
  const band = bandFor(score).band;
  const colour = COLOURS[band] ?? "#6cbf3a";
  const r = 70;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="280" viewBox="0 0 240 280">
<rect width="240" height="280" rx="28" fill="#f8f7f2"/>
<circle cx="120" cy="115" r="${r}" fill="none" stroke="#e6e4dc" stroke-width="14"/>
<circle cx="120" cy="115" r="${r}" fill="none" stroke="${colour}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 120 115)"/>
<text x="120" y="128" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="46" font-weight="700" fill="#14331f">${score}</text>
<text x="120" y="152" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="14" fill="#6b6b63">/100</text>
<text x="120" y="230" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="24" font-weight="700" fill="${colour}">${band}</text>
<text x="120" y="258" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="13" fill="#6b6b63">Sláinte Score</text>
</svg>`;
}

export const Route = createFileRoute("/api/public/score-card")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const raw = new URL(request.url).searchParams.get("score") ?? "";
        const score = /^\d{1,3}$/.test(raw) ? Number(raw) : NaN;
        if (!(score >= 0 && score <= 100)) return new Response("Invalid score", { status: 400 });
        return new Response(scoreCardSvg(score), {
          headers: {
            "Content-Type": "image/svg+xml; charset=utf-8",
            "Cache-Control": "public, max-age=31536000, immutable",
            "Access-Control-Allow-Origin": "*",
          },
        });
      },
    },
  },
});
