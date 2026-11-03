import type { ScoreExample } from "./day-score-examples";
import labels from "./journal-health-halo-labels.json";

export const HEALTH_HALO_SCORES: Record<string, { title: string; intro: string; items: ScoreExample[] }> = labels as Record<string, { title: string; intro: string; items: ScoreExample[] }>;