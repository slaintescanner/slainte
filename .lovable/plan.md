# Sláinte: first iPhone release and the €39.99 lifetime offer

## Verdict

**Not ready to submit.** Nothing needs starting over, but eight of ten areas fail. I recommend two releases:

1. **1.0, free.** Scanning, scores, alternatives, history. No Sláinte+ screens at all.
2. **1.1, the launch offer.** Lifetime purchase, Restore Purchases, Offline Scanning, Deeper Insights, Better Swaps, calculator, steps.

Why split: Apple lets an app unlock something bought on a website only if it is [also sold inside the app](https://apple-docs.everest.mt/docs/app-store-review/3.1.3(b)/). No Apple purchase exists yet, so showing Sláinte+ in 1.0 risks rejection.

**What I could not test:** the app on an iPhone. The simulator is locked in Plan mode, so the results below come from the code, the live website, the database, App Store Connect and Quick view. Real iPhone behaviour is unverified and must be tested before submission.

## Part 1: iPhone release audit

| Area | Result | What I found |
|---|---|---|
| Sign-in | FAIL | Email, Google and Apple are switched on, and the signed-out guard works. No account has ever been created with Apple (128 email, 63 Google, 0 Apple). With no signal and a sign-in over about an hour old, the app shows Welcome as if signed out. Sign-up has no Privacy or Terms links. |
| Scan and search | FAIL | Live lookups answered in 0.1 to 1.7 seconds and an unknown barcode was handled properly. "Tayto" lists "158" and "aburger" near the top. A slow request has no time limit of its own. With the camera refused, there is no button to phone Settings. |
| Product scores | PASS, with fixes | 528 checks pass and 3 older food examples fail. Some lines show foreign words, such as "Céréale and sucre in this one". |
| Missing-product recovery | PASS, with a fix | The photo steps, retry messages and saving are in place. A brand new product loses the allergens and serving size read off its pack. The camera part needs an iPhone. |
| Alternatives | FAIL | Of 872 products scanned by people other than you, 281 are ready for alternatives. Beanz sits on the "Tomato sauce" shelf and Mars has no shelf. |
| History sync | FAIL | A scan that fails to save stays on the phone and is never sent again. A scan deleted on the website can reappear on the phone. |
| Account deletion | FAIL | Assistant chats, assistant memories and shopping lists stay on the server. Scans and calculator details stay on the phone. A renewing yearly member is refused until they cancel by email link. |
| Permissions and privacy | FAIL | The app asks for background location for Walking, which the public cannot open. The policy omits the iPhone app, Apple sign-in, body details, steps, walks, shop-page reading and AI label reading. |
| Unavailable functions | FAIL | "Coming soon" shows on the Agent tab, Browse Web, Offline Scanning and AI Shopping Assistance. |
| App Store listing | FAIL | The name is "Trysláinte". Description, screenshots, category, age rating, support and privacy addresses, and review contact are empty. The drafted subtitle is cut off at "Ingredient Chec". Build 12 is attached; build 13 is newest. |

### Fixes for 1.0

1. **Sign-in:** keep people signed in without signal, add Privacy and Terms links, prove Apple sign-in on an iPhone.
2. **Scan and search:** add a time limit with a retry, an "Open Settings" button, and put exact brand matches with a score first.
3. **Scores:** settle the 3 failing examples one by one, without changing a score just to pass a check. Stop foreign label words reaching the line. Keep allergens and serving size when a new product is photographed.
4. **Alternatives:** correct the shelves for the most-scanned products, starting with beans and chocolate bars. Show nothing when there is no fair match.
5. **History:** queue failed saves and send them later with their original time. Make deletions apply everywhere.
6. **Deletion:** remove everything listed above from server and phone. Stop a yearly renewal as part of deletion. Test the Apple disconnect step.
7. **Remove from 1.0:** Agent tab, Browse Web, all Sláinte+ and member tools, Walking, and the location and motion permissions. Saved data and memberships stay untouched.
8. **Privacy:** update the policy, fill in Apple's privacy answers, and tell people before a label photo goes to an AI service, since Apple [requires clear disclosure and permission](https://developer.apple.com/news/?id=ey6d8onl) when personal data is shared with one.
9. **Credits:** add an Open Food Facts credit. The phone app has none.
10. **Listing:** rename to Sláinte, write the text in the app's own language setting, add screenshots, and give Apple a review login.

**Risks you should know about**
- Apple may object to an account being required before scanning. I would keep your rule and explain it in the review notes.
- My Shops shows retailers' logos and reads their pages. It stays only if it passes on a real iPhone and you are comfortable with the logo rights.

## Part 2: Sláinte+ lifetime audit

| Item | Result | What I found |
|---|---|---|
| Existing memberships | PASS | One gifted lifetime member plus your admin account. No paid purchase is on record. Both stay as they are. |
| Price | FAIL | The website says €39, not €39.99, and sells yearly plans from €9 to €30 beside it. |
| 1,000 cap | FAIL | There is no cap or counter anywhere. |
| Purchase security | FAIL | Checkout trusts the account and test or live setting sent by the browser. The phone counts test purchases as real membership. I could not confirm whether test payments are on. |
| Refunds | FAIL | A refunded lifetime purchase would keep access. |
| Deeper Insights, Better Swaps | PASS in code | Both are checked on the server. Better Swaps inherits the shelf gaps above. |
| Offline Scanning | FAIL | Not built, yet the website lists it as a feature. |
| Calculator and steps | PASS in code | Bonuses. Steps need an iPhone check. |
| Walking | HOLD | Test on build 13, already in TestFlight. It returns only after you pass it. |
| AI assistant | OUT | Remove it from every Sláinte+ promise. Sell it later as its own paid add-on. |

### Can the build include Apple purchases?

**Yes on paper, not yet proven.** Lovable's build guidance names one supported library, RevenueCat, at an exact version; newer versions fail to build. No Sláinte build has contained it, so one test build must prove it first. You would need a RevenueCat account and Apple's paid-apps agreement, bank and tax details.

### How the purchase would work

- **Your server decides access**, never the phone. It confirms each purchase with the payment provider before unlocking.
- **One membership everywhere:** bought on web or iPhone, it opens on both.
- **Shared cap:** starting checkout holds one of 1,000 places for a short time. A verified payment takes it; an abandoned one frees it. Apple has no quantity limit, so the server closes sales on both sides at 1,000. Anyone Apple has already charged is honoured.
- **Restore Purchases:** a visible button that rechecks with Apple. One purchase belongs to one Sláinte account.
- **Refunds** remove that purchase only, not a gift or another plan.
- **Testing:** Apple test accounts through TestFlight. Test purchases never unlock real accounts or use up a place. Cases: buy, cancel, pending, restore, reinstall, second account, refund, and the last place bought twice at once.

### Offline Scanning

- **Contents:** about 53,500 already scored products from the open product databases, roughly 3 MB before compression, without photos.
- **Left out:** the 6,701 labels collected from shop listings, and products found by web search. I found no licence allowing us to hand those out as a download.
- **Versions:** each download carries a version, date and checksum. A new one replaces the old only once complete.
- **In use:** scan offline, see the score marked with its download date. Unknown barcodes are saved and looked up when signal returns. Every scan syncs once, at its real time.
- **Licence point to settle first:** Open Food Facts requires [credit and that combined databases are released openly too](https://support.openfoodfacts.org/help/en-gb/12-api-data-reuse/94-are-there-conditions-to-use-the-api). Scores in the download may have to be open as well. Ask them in writing before building it.

## What happens when

**Can be finished today, once you approve**
1. All ten 1.0 fixes and their checks.
2. Purchase security fixes and correct offer wording, prepared but not published.
3. Listing text and privacy answers, drafted for your review.
4. A preview for you to go through.
5. iPhone simulator checks, once a build contains the changes.

**Needs you**
- Approval to publish the website, then upload the 1.0 build.
- A real iPhone run: camera, Apple and Google sign-in, no signal, deletion on a spare account.
- Apple's review, on their timing.

**Needs a later build (1.1)**
- Apple purchase, Restore Purchases, the shared cap, Offline Scanning and the member screens. Apple requires the [first purchase to go in with a new app version](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/).
- Walking, after it passes. The AI add-on is separate again.

**Stays locked until you review it:** live payments, prices, website publishing, App Store submission.

## Decisions for you

I will use the first option unless you say otherwise.

1. **First release:** free 1.0 now, or wait and launch everything together in 1.1?
2. **Yearly plans:** stop selling them when the lifetime offer opens, or keep both?
3. **The cap:** 1,000 paid places with gifts not counted, or gifts included?

Approving this plan starts the 1.0 and purchase security fixes, with nothing published. The rest of Part 2 waits for your answers.

## Technical details

- **Offline sign-out:** `useSession` treats a failed token refresh as no session. Keep the stored identity on network errors only; server routes still verify the token.
- **Scan queue:** optional `clientId` and `scannedAt` on `saveMyScan`, unique per user and client id, so installed builds keep working. The same queue later serves Offline Scanning.
- **Deletion:** `assistant_messages`, `assistant_memories` and `shopping_list_items` have no link to the account. Clear them in `deleteMyAccount`, clear `staged_products.submitted_by`, and wipe account-owned device keys.
- **Checkout:** require sign-in in `createCheckoutSession`, take user, email and environment from the server, allow only known prices, and handle refunds in the webhook. The webhook currently records any one-off payment as lifetime.
- **Entitlements:** one shared access check, live environment only, replacing the four separate ones. Add a purchases table (source, product, environment, unique transaction id, status) and a slot-hold table with an atomic claim. Existing `subscriptions` rows are not rewritten.
- **Apple:** `react-native-purchases@11.1.1`, non-consumable product, Family Sharing off, signed-in user id as the RevenueCat user id, authenticated webhook plus a server re-check.
- **Offline store:** `expo-sqlite`, re-scored with the current engine at build time, served through a member-only route with a short-lived link.
- **1.0 native config:** remove the location and motion plugins and the background task import; reword the photo permission, which mentions walks.
- **Tests to add:** queued scans, deletion coverage, access rules by environment, the 1,000th slot under simultaneous claims, refunds.
