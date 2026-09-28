# Flow audit: Sláinte+ only for paying members, swaps with a scroll-then-paywall

## Audit findings

Places a free (signed-in, unpaid) user can currently see Sláinte+ features:

1. **Account menu**: always shows a "Sláinte+" link, which opens the locked members area.
2. **Product page swaps**: free users get one full swap card on Poor/Bad products, with a link to more.
3. **Sláinte+ pages** (/plus, Insights, Swaps, Assistant, Offline): a free user can open them by typing the address. They see the page title and intro above a locked panel. The data itself is already protected on the server: Insights and My Swaps refuse free users.
4. **Dashboard**: already correct. Members see "Open Sláinte+" and free users see "Become a Sláinte+ member".
5. **Public marketing pages** (/premium, /how-to-use, /recommendations) describe the features. These are sales pages, so they stay.

## Changes

### 1. Hide member areas from free users
- **Account menu**: members see "Sláinte+". Free users see "Become a member", which goes to /premium.
- **Sláinte+ pages**: free users who open any /plus address are sent straight to /premium, with no feature title or content shown first. Signed-out visitors still go to sign in first.
- The server checks stay as they are, and every member-only data request keeps refusing free users.

### 2. Swaps at the bottom of every scanned product
- The swaps section moves to the bottom of the product page and shows for any product that has a better match, not only Poor/Bad ones.
- **Free users** see a sideways-scrolling row of 3 real swaps. The 4th slot is a paywall card: "See all 12 better options with Sláinte+" (the real number), with a "Become a member" button to /premium. Nothing past the first 3 is sent to their phone.
- **Members** see the same row with every swap (up to 5) and no paywall card.
- **Signed-out visitors** see the same free view. The paywall card then asks them to sign in first and returns them to membership.
- If there's no better match, nothing is shown to free users. Members see "No better match in our catalogue yet".

```text
[ swap 1 ] [ swap 2 ] [ swap 3 ] [ lock: See all 12 with Sláinte+ ]   <- free
[ swap 1 ] [ swap 2 ] [ swap 3 ] [ swap 4 ] [ swap 5 ]               <- member
```

### 3. Checks
Browser runs in three states, each on desktop and phone:
- **Signed out:** menu, product page swaps (3 plus the paywall card), and a /plus address.
- **Signed in as a free test account:** the same three checks.
- **Signed in as you (admin):** the full list with no paywall, and every Sláinte+ page opens.

I'll also confirm directly that the server gives a free user no more than 3 swaps and no Insights or My Swaps data.

## Technical details
- `src/components/nura/header.tsx`: branch the menu item on `useMembership().isMember`.
- `src/components/nura/members-only.tsx`: when `!loading && !isMember`, `navigate({ to: "/premium", replace: true })` and render nothing. Title/lead render only for members. The `Locked` panel is removed.
- `src/utils/swaps.functions.ts`: `FREE_SWAP_LIMIT = 3`. Free callers get `swaps.slice(0, 3)` and `total`; members get all. The Poor/Bad-only condition is dropped.
- `src/components/nura/better-swaps.tsx`: a horizontal snap-scroll rail (`overflow-x-auto snap-x`) of compact swap cards, plus a trailing locked card for free users. It is rendered after `RefreshProduct` at the bottom of `product.$barcode.tsx`. `SwapRow` stays for /plus/swaps.
- A free test account is created through normal sign-up for the free-state check, then removed afterwards.
