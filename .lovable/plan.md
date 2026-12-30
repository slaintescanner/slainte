# Sláinte 1.0: everything working, sold from day one

Every screen people can see will work, and version 1.0 goes to Apple with the €39.99 lifetime purchase inside it. Approving this plan starts the build work only. Publishing the website, live prices, uploading a build and submitting each still need your separate yes.

## Where each part stands

| Part | Today | Still needed |
|---|---|---|
| Agent and Ask Sláinte | Built, switched off | List pictures, a daily limit, checks, switch on |
| Browse Web | A picture of a button | Build it |
| Offline Scanning | Not built | Build it, settle the data licence |
| Deeper Insights, Better Swaps, calculator | Built | iPhone check |
| Step counter | Built | Real iPhone check |
| Buying Sláinte+ on iPhone | Not built | Build it, plus your Apple and RevenueCat setup |
| Walking | Hidden | Stays hidden until you pass it on a real iPhone |

## Build order

### 1. Agent
- Show product pictures in the shopping list. The list never shows them today, which may be the picture problem you reported. About 4,200 of 6,700 SuperValu products have one; the rest get a neutral tile.
- Add a daily limit of 30 messages per person so AI costs stay predictable.
- Try real questions again: lists, meal plans, workouts, scans and memory. Fix what is weak.
- Switch it on in the Agent tab, Ask Sláinte and the website, and remove the Coming soon labels.

### 2. Browse Web
- Tapping it opens a page with an address and search bar, using the same browser as My Shops.
- The score bubble appears on product pages from any shop, read from the page's own label. If the page has none, Sláinte searches online for it, as it does now.
- "Better pick" stays off outside your six shops, because of your rule that alternatives must come from the same shop.
- **This raises the age rating.** Apple rates apps with [free web browsing](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/) 16+.

### 3. Buying Sláinte+ on the iPhone
- A Sláinte+ screen with what is included, the price, one Buy button and **Restore Purchases**.
- Your server confirms each purchase before anything unlocks. It then works on the website and the phone.
- The 1,000 places are shared between website and iPhone. Gifts do not use one. If two people buy the last place at once, both are honoured.
- A refund ends access. The gifted member and your admin account keep theirs.
- Website price moves from €39 to €39.99 at launch, and new yearly plans stop. Apple lets an app unlock website purchases only when the [same thing is sold in the app](https://developer.apple.com/app-store/review/guidelines/).

### 4. Offline Scanning
- Members download a product pack once on Wi-Fi: about 53,500 scored products, roughly 3 MB before compression.
- With no signal, a barcode shows its score and the pack's date. An unknown one is saved and looked up when signal returns.
- SuperValu labels and products found by web search stay out, as I found no licence to pass them on.
- I build it with a small test pack first. The full pack waits for Open Food Facts to answer in writing on whether our scores can go in it. I will draft that email.

### 5. Loose ends
- Remove the leftover location permission, which the next build would still carry.
- Fix the baked beans shelf, add a time limit with Try again on slow requests, and stop a scan deleted on the website reappearing on the phone.
- When someone deletes their account, keep their shopping list products with no link to them. Chats and memories are still deleted. The privacy page will say so.
- Add the Open Food Facts licence credit and the Agent's use of AI to the website only.
- Correct the website and App Store text so it promises only what works.

### 6. Test, then release
1. Automatic checks, Quick view and the iPhone simulator.
2. With your yes: publish the website, then upload build 14 to TestFlight.
3. You test on a real iPhone: camera, Google and Apple sign-in, no signal, shops, Browse Web, Fill trolley signed in to SuperValu, steps, account deletion.
4. Test purchases with an Apple test account: buy, cancel, restore, reinstall, refund.
5. Attach the tested build to version 1.0 in place of build 12, together with the lifetime purchase. Submit with your yes, with release set to manual.

## What only you can do

1. **Bank and tax details with Apple.** This sets the launch date. Nothing can be sold in the app until then.
2. **RevenueCat account.** It handles Apple purchases. It is [free up to $2,500 a month in sales, then 1%](https://www.revenuecat.com/pricing).
3. **EU trader check.** Apple is still reviewing it, and it has to clear before an Irish release.
4. **Apple's message about build 11**, rejected for outside testers on 29 December. Please send it to me.
5. **Listing:** screenshots, privacy answers and a phone number for Apple's reviewer. I will prepare the text and a reviewer login with membership.
6. **Website payments:** I found no live payment key, so that account needs finishing before the website can sell.

## Risks you have accepted or should know

- With no permission pop-up before photos go to AI, Apple may refuse the build. Its rule asks for [explicit permission](https://developer.apple.com/app-store/review/guidelines/) before personal data goes to an AI service. Agent chats fall under it too.
- Offline Scanning depends on an outside answer. If it is late, I will ask you whether to launch without it.

## Two choices to confirm

I will build the first option unless you change it.

1. **Agent:** included with Sláinte+ at launch, described as not promised for life. Your earlier brief had it as a separate paid extra. With only the lifetime offer on sale, a separate Agent would be a locked screen nobody can buy.
2. **After 1,000 are sold:** the offer closes and shows as sold out. A yearly plan inside the app would need its own update, planned before you get close.

## Technical details

- **Agent:** `AGENT_LIVE` on; render `imageUrl` in `ShopList.tsx`; a usage row per user and day, since clearing the chat deletes messages; restore the chat in `plus.assistant.tsx`.
- **Browse Web:** new signed-in screen sharing the scoring logic now inside `app/shop/[id].tsx`. `scoreShopPage` and `scoreShopOnline` accept an unlisted https host only when the page declares a product. Unlisted hosts are never fetched by the server, never write kept page labels, and send no photo addresses.
- **Purchase:** `react-native-purchases@11.1.1`, the version Lovable's build supports, loaded safely when missing. Non-consumable product, account id as the RevenueCat user id, Family Sharing off. Signed webhook plus a server re-check writes a purchase row with a unique transaction id; test purchases never count live. `summariseMembership` stays the one access rule. The cap is checked before the Apple sheet opens, since Apple cannot hold a place.
- **Price:** `LIFETIME_PRICE` and `LIFETIME_PRICE_ID` change together after the €39.99 price exists. Yearly prices leave `isKnownPrice`.
- **Offline:** versioned file with checksum, member-only link, `expo-sqlite`, swapped in only once complete. Scores are produced by the existing scorers. Offline scans use the existing scan queue.
- **Deletion:** `shopping_list_items.user_id` becomes nullable; deletion clears it and rounds `created_at` to the month. Row access rules stay owner only.
- **Tests:** daily limit, unlisted host rules, access after buy, refund and restore, the last place, pack version swap, offline lookup, list unlinking.
