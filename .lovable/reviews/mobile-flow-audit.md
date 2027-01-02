# Sláinte phone app: flow audit, 2 January 2027

Walked in the phone preview (390 wide light, 390 dark, 320 light) as four people: signed out, free user, Sláinte+ member, and the owner. 33 addresses were opened per run, every write was blocked so no real data changed, and each screen was measured for sideways overflow, unnamed controls and tap targets under 44. Free user and plain member were the owner's account with the membership answer swapped, because no second real account exists. Nothing here was checked on a real iPhone or Android phone.

## Flow matrix

Taps are counted from the Home tab. "Before" is what the app did this morning.

| Pri | Flow | Finding, with the screen it was seen on | Before | After | State |
|---|---|---|---|---|---|
| P0 | Free user opens any member tool | Protein calculator, Step counter, Training calendar, Shopping lists, Recipe book, Deeper Insights, Better Swaps, Offline Scanning each showed only "This is part of Sláinte+." with no control at all (0 buttons measured on all 8). Account lists five of them to free users. | Dead end, back only | 1 tap: See Sláinte+ | Fixed |
| P0 | Two accounts on one phone | The shopping lists were held in the phone's memory and never dropped at sign out, so the next person could see the last person's lists and badges until a fresh read landed, and for good with no signal. Recipes, walks and scans were already cleared. | Lists could leak | Dropped at sign out and on any account change; a late answer for the old account is ignored | Fixed, 2 tests |
| P1 | Me to a shopping list | With two or more shops each card had to be pressed to unfold, then pressed again to open. | 4 taps (5 from the Shop tab menu) | 3 taps (4 from the Shop tab menu) | Fixed |
| P1 | Settings, AI processing | The three switches measured 40 x 20, under the 44 minimum, in light, dark and at 320. | 40 x 20 target | Whole row is the switch, 52 high | Fixed |
| P1 | Better alternatives, free user | "Sláinte+ members see all N alternatives." was plain text with nowhere to go. | Dead end | 1 tap: See Sláinte+ | Fixed |
| P1 | Back button wording on iPhone | Member tools said "Sláinte+" or "Account" on the back button even when opened from My Shops, the Agent menu or a recipe; Sláinte+ said "Me" while the screen is titled Account. | Three different, sometimes wrong, labels | "Back" everywhere | Fixed |
| P1 | Training calendar stats | Stats sat folded at the bottom. You approved opening it on 2 January. | 1 tap to see | 0 taps | Fixed |
| P1 | Scan to product to shop or list | A scanned product has no way to add it, or its better swap, to a shopping list or to find it in a shop. The only way onward is Better swap and See all. | No path | No path | Not built: needs your decision on how it should work |
| P1 | Shared shopping list | No share control exists on a list. The private link you approved is still to build. | No path | No path | Not built |
| P2 | Account, Dashboard row | Dashboard only jumps to the Home tab, which is always one tap away in the bar. Kept because the phone mirrors the website's menu by your rule. | 2 ways to Home | Unchanged | Your call |
| P2 | Sláinte+ for a free user in the preview | "Already a member? Your access is available when you sign in." reads oddly to someone already signed in. Left alone: it is payment wording and purchases are switched off. | Unchanged | Unchanged | Your call |
| P2 | Better Swaps | Showed its loading shape for over 2.5 seconds on your account before swaps arrived. | Slow first view | Unchanged | Noted, not measured further |
| P2 | Names | Two rows on Recipes are close in name: "Irish favourites" (Sláinte's own recipes) and "From Irish kitchens" (links to other people's). | n/a | New | Rename if you prefer |
| P2 | Screen readers in the preview only | Folding cards and selected pills do not announce open or selected in the web preview. On a phone they use the system's own state. | Unchanged | Unchanged | Noted |

## What held up, with the evidence

- Finding things: every main place is 1 or 2 taps from Home. Scan 1, My Shops 1, Agent 1, Me 1, History 2, Settings 2, Sláinte+ 2, each member tool 2, a recipe 3, a walk 3 (Me, Walking, Start Walk) plus one Continue the first time for the location explanation.
- Scan by typing: Scan tab, type, Check is 2 taps and the typing; back returns to Scan with the barcode still in the field.
- Home search: typed "hummus", opened Hummus Chips, came back, the search text was still there.
- Agent: a half-typed message survived switching to Home and back. Named chats and the menu were checked in the earlier saved chats work.
- Recipes: search, filters, saving and the shopping list hand-off were checked in the earlier Recipes work; today the new link rows were added to that check.
- Irish names keep an English title beside them: "Training" with Féilire, "Your walks" with Siúlóidí, "You" with Fúm féin.
- Sign in: Welcome has two buttons; both forms carry Privacy Policy and Terms of Use links; signed out, every app address goes to Welcome.
- Nothing overflowed sideways on any screen at 390 or 320, in light or dark. No control was without a name. The only targets under 44 were the three switches above, and calendar day cells at 320 wide (35 x 74, 37 wide in the worst case).
- With the server failing: Home, History, Shopping lists, Recipes, the new links screen, Deeper Insights and the Training calendar each said what failed in plain words and offered Try again. With the membership check failing, member tools say so and offer Try again.
- Visiting screens sent one write of its own: opening a shop page asks for its score. Nothing else wrote without a tap.

## Not checked

- A real iPhone or Android phone: camera, keyboard covering fields, safe areas and notch, haptics, the in-app browser that opens recipe links, the step sensor.
- Large text. The preview cannot enlarge text the way a phone does. 38 places cut text to one line, which is where large text would bite first.
- No signal on a phone. The preview test made the server fail rather than cutting the connection.
- A second real account. Account switching is covered by tests, not by two people signing in.
- Consent switched off was not pressed, since that writes to your real account; the earlier consent work tested the refusal.

## Irish recipes added (owner only)

48 links, each opened and read today. Nothing is copied: no ingredients, no method, no photo. A card shows the name, who wrote it, where it lives and only the facts that page prints.

- Colman's Kitchen, 2: Pesto Beef & Bean Stir-Fry and Spiced Mince & Tomato Bulgar Bowl, both credited "Recipe by Colman Power" on Savour Kilkenny, Serves 4. The pages print no time, calories or protein, so the cards show none. Marked as a draft, with no partnership wording.
- From Irish kitchens, 46: Savour Kilkenny 14 (David Gillick, Derval O'Rourke, Kathryn Thomas, Sinead Delahunty, Roz Purcell, Sophie Morris, Neven Maguire, Nathalie Lennon, Orla Drumgoole), The Happy Pear 8, Flahavan's 6 (Daniel Davey, Roz Purcell, Karl Henry, Lili Forberg, Mary Flahavan, Donal Skehan), Irish Heart Foundation 5, safefood 7, Bord Bia 6.
- Ways to narrow, with real counts: High protein 19, Everyday 32, Budget 4, Breakfast 7, Vegetarian 13.
- High protein is only used where the page prints 30 g or more a serving, or the publisher labels it high protein itself. Vegetarian and vegan only where the publisher says so. Budget only where safefood marks it low cost or from its 101 Square Meals budget cookbook.
- Figures: Bord Bia and the Irish Heart Foundation print calories, protein, carbs and fat for a serving. safefood prints calories and fat but no protein, so its cards show calories only. The Happy Pear states protein on one page ("approx 40g of protein per serving"). Savour Kilkenny and Flahavan's print none.
- Rights: every link is "link only". Showing a full recipe, adding it to a shopping list or giving its macros is switched off for all 48 and turns on per recipe only once its author agrees in writing.

Things to know:
- safefood and Bord Bia block automated visits, so their pages were read through a web search's own copy of the page, not opened directly. The figures match what that copy showed.
- The safefood address you gave for Warm chicken noodle salad was /recipes/warm-chicken-noodle-salad. The page found is /recipes/lunch/warm-chicken-noodle-salad, so that is the one linked.
- safefood's beef chilli and stroganoff pages were only read in part, so their calories are left blank rather than guessed.
- Linked recipes cannot be saved with the heart yet, because Saved holds full recipes.
- The Happy Pear links are its public recipe pages only; nothing from its paid courses.

## Féilire videos

Yes, they still open YouTube searches. The six suggestions are search phrases, not videos, each opens youtube.com search results outside the app, and they only show to someone who has never put anything on the calendar.

Plan for playable official videos, not built:
1. A short list kept on the server, so it can change without a new app: the exact video ID, title, channel and its link, length and kind of training. Only videos from the maker's own channel.
2. Each ID checked by a script before it is listed, and again on a schedule: it asks YouTube's own lookup whether the video exists and allows embedding, and takes the title and channel from that answer rather than from typing. One that fails is dropped from the list.
3. Played with YouTube's own player inside the web view the app already has, with YouTube's controls and logo left visible, no autoplay, and the title, channel and a "Watch on YouTube" link under it.
4. If the player reports an error or is not ready within a few seconds: a plain "This video cannot play here" with Open in YouTube, which is what happens today.
5. The player opens on the calendar screen itself, as a card or sheet, so the month and the chosen day stay exactly as they were, with "Add to" that day beside it.
6. Checks: layout and the error fallback in the preview; then actual playback, full screen, sound, rotation and coming back to the same day on a real iPhone and Android phone. Playback cannot be proven in the preview.
YouTube's current rules for embedding inside an app need to be read at build time, before step 3 is fixed.

One licensed CrossFitOS MP4 first: yes, that is the right order, and it needs two things from you: the file, or its address, and the licence terms in writing. Then it is one file, checked for format and size, hosted on Sláinte's own storage, shown on one owner only card with the credit the licence asks for, and played on a real iPhone and Android phone before any more are added. No CrossFitOS file or licence is in the project today.
