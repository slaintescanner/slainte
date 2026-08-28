# Nura MVP: accounts, scanner, product page

Turn Nura from a marketing site into a working app: people create an account, scan a real barcode with their phone camera, and get a product page with their scan saved to history. Scoring, AI explanations and the step counter come in a later pass.

## What changes for the visitor

1. Landing page and all SEO pages stay public exactly as they are.
2. `/scan` becomes the real scanner. Visitors who are not signed in see a short sign in gate on that page instead of the camera, with the existing waitlist as a no account fallback.
3. `/auth` handles sign up and sign in with Google (one tap) and email plus password, with a "check your email" confirm state and a password reset flow.
4. Signed in people get `/dashboard` with a big "Scan a product" button and their recent scans, plus `/history` for the full list and `/product/$barcode` for a scanned product.
5. Header becomes session aware: signed out shows "Sign in", signed in shows an account menu with History and Sign out.

## Scanner behaviour (from the scanner spec)

- Full viewport camera view, no site navigation while scanning. Back button, title, rounded scan frame with a subtle sweep animation, one line of instruction, flash toggle only when the device supports it, and "Enter barcode manually" underneath.
- One explicit state drives the whole screen: idle, requesting permission, scanning, detected, looking up, found, not found, permission denied, unsupported, error. No competing boolean flags.
- One physical scan produces exactly one lookup (duplicate lock), then a subtle green confirmation plus a short haptic, camera stops immediately, then "Finding your product...".
- Camera always stops on detection, on back, on unmount, when the tab is hidden, and on unrecoverable errors.
- Formats limited to EAN-8, EAN-13, UPC-A, UPC-E. No QR codes.
- Manual entry accepts 8, 12, 13 or 14 digits and goes through the same lookup path.
- Plain language error states, never raw exceptions. Product not found reads "We haven't seen this one before." with a "Scan again" action.
- Camera frames never leave the device. Only the barcode string is sent to the backend.

## Product page

Product name, brand, image, category, organic flag if known, ingredients list and nutrition per 100g where available. A clearly marked placeholder block where the Nura Score will live, so the score engine can drop in without redesigning the page. A "Save to history" happens automatically on lookup, with a remove action from history.

## Technical section

**Architecture (mirrors the spec's module boundaries)**

```text
src/features/scanner/
  components/  BarcodeScanner, ScannerOverlay, ScannerHeader,
               ScannerControls, ScannerStatus, ManualBarcodeEntry
  services/    scanner.ts (interface + selection), webScanner.ts,
               nativeScanner.ts (Capacitor stub, unused on web)
  hooks/       useBarcodeScanner.ts
  types.ts     ScannedBarcode, BarcodeScanner interface, ScannerState
src/services/products/
  productService.ts, openFoodFactsAdapter.ts, types.ts
```

The React UI talks only to the `BarcodeScanner` interface, so a Capacitor build later swaps in `@capacitor-mlkit/barcode-scanning` without touching UI.

**Web scanning**: `barcode-detector` polyfill first (native `BarcodeDetector` where the browser has it), `@zxing/browser` as the fallback. Both installed as dependencies. Native ML Kit path is stubbed behind the same interface, no Capacitor install in this pass.

**Product lookup**: server function `getProductByBarcode` (client safe module, no auth needed to read cached products, auth required to save a scan). Flow: normalise barcode, read the existing `products` table cache, on miss fetch Open Food Facts API v3 server side with a `Nura/0.1` User-Agent, map through `openFoodFactsAdapter` into the normalised Nura `Product`, upsert into `products`, return `{ found: true, product }` or `{ found: false, reason }`. Open Food Facts fields never leak past the adapter. The frontend never calls Open Food Facts directly.

**Database**: `products`, `profiles`, `scans` already exist with row level security. Two migrations needed:
- allow anonymous and authenticated read of `products` plus a service side upsert path, since lookup must work before sign in on a shared cache.
- harden the existing `handle_new_user` trigger function (revoke public execute) to clear the two outstanding security warnings.

**Auth**: `/auth` route (public) with Google via the Lovable broker helper and email plus password, `emailRedirectTo` set to the site origin, `/reset-password` public route calling `updateUser({ password })`. Google provider configured in the same pass so first sign in does not error. Protected app routes live under the managed `_authenticated` layout: `_authenticated/dashboard`, `_authenticated/history`. `/scan` and `/product/$barcode` stay top level and public so they stay shareable, with the scan action itself gated inline by session state. Single root `onAuthStateChange` subscriber invalidates the router. Sign out cancels and clears the query cache, signs out, then replaces history with `/auth`.

**Analytics**: provider agnostic event helper emitting scanner_opened, camera_permission_requested/granted/denied, barcode_detected, product_lookup_started, product_found, product_not_found, product_lookup_failed, scanner_closed. No frames, no images, no personal data.

**Out of scope in this pass**: scoring engine, AI explanations, OCR label fallback, step counter, subscriptions, Capacitor native build.

**Copy rule**: no em dashes anywhere.

## Verification

Build plus a headless browser pass at mobile width: sign up, sign in, gated scan screen, manual barcode entry against a real Open Food Facts barcode, product page render, scan saved and visible in history, sign out. Camera permission and real scanning need a physical phone, which I will call out rather than claim as tested.
