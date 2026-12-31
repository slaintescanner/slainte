/**
 * Starter ideas for a calendar with nothing on it yet. Each one is a YouTube search, never a
 * named video: Sláinte does not invent video titles or links, so the person picks from real results.
 */
export type VideoIdea = { id: string; label: string; search: string };

export const VIDEO_IDEAS: VideoIdea[] = [
  { id: "beginner-10", label: "10 min beginner workout", search: "10 minute beginner workout no equipment" },
  { id: "low-impact-15", label: "15 min low impact", search: "15 minute low impact workout standing" },
  { id: "dumbbell-20", label: "20 min dumbbell full body", search: "20 minute full body dumbbell workout" },
  { id: "stretch-10", label: "10 min morning stretch", search: "10 minute morning stretch routine" },
  { id: "yoga-20", label: "20 min beginner yoga", search: "20 minute yoga for beginners" },
  { id: "walk-30", label: "30 min indoor walk", search: "30 minute indoor walking workout" },
];

export function youtubeSearchUrl(search: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`;
}

/**
 * Suggestions are for someone starting out: shown only when the server says nothing has ever
 * been put on the calendar, and nothing has been added since. Unknown counts as started.
 */
export function showVideoIdeas(started: boolean | undefined, entryCount: number): boolean {
  return started === false && entryCount === 0;
}
