# Marketing and editorial content

These files support the public web experience and organic discovery. They are live source files, not disposable campaign archives. Keep established URLs, image imports and metadata intact.

| Area | Existing paths |
| --- | --- |
| Journal and educational pages | `src/routes/media.tsx`, `src/routes/learn.*`, `src/lib/journal*` |
| Editorial images | `src/assets/journal/` |
| Search landing pages | `src/routes/food-scanner.tsx`, `src/routes/food-scanner-ireland.tsx` |
| Story and homepage | `src/routes/story.tsx`, `src/routes/index.tsx`, shared presentation components |
| Search metadata | `src/lib/seo.ts`, `src/lib/batch-head.ts`, sitemap route, `public/robots.txt` |
| Instagram/TikTok profile links | `src/lib/social-links.ts`, its test, and `src/components/nura/footer.tsx` |

The social link module currently handles app deep links and browser fallback. A future simplification to ordinary HTTPS footer links is proposed, not implemented here. Avoid including social navigation and editorial assets in the native app unless explicitly needed. Keep editorial examples tied to verified labels and the shared scoring engine; they must not change catalogue values.
