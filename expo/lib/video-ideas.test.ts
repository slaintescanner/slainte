import { expect, test } from "bun:test";

import { showVideoIdeas, VIDEO_IDEAS, youtubeSearchUrl } from "./video-ideas";

test("video suggestions show only for someone who has never put anything on the calendar", () => {
  expect(showVideoIdeas(false, 0)).toBe(true);
  expect(showVideoIdeas(false, 1)).toBe(false);
  expect(showVideoIdeas(true, 0)).toBe(false);
  expect(showVideoIdeas(undefined, 0)).toBe(false);
});

test("each suggestion opens a YouTube search, never a named video", () => {
  expect(youtubeSearchUrl("10 minute morning stretch routine")).toBe("https://www.youtube.com/results?search_query=10%20minute%20morning%20stretch%20routine");
  for (const idea of VIDEO_IDEAS) expect(youtubeSearchUrl(idea.search)).not.toContain("watch?v=");
});
