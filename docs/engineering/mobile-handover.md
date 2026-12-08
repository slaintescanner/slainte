# Mobile handover — proposed scope

Goal: production-ready iOS and Android application that reuses Sláinte's existing catalogue, scoring, identity and membership infrastructure while retaining the founder's ability to iterate through Lovable.

## Existing web functionality

Barcode lookup, photo label capture, product scoring where sufficient data exists, Irish brand identification, scan history, Better Swaps and membership-related flows. The offline scanner and AI assistant routes are currently Coming Soon placeholders, not delivered features.

## Decisions to agree with the developer

- Shared code strategy and native camera integration; TanStack Start has server functions and cannot be assumed to be a static frontend.
- Authentication/session handling, secure API boundaries and a single source of truth for scoring and product data.
- Mobile payments and entitlement synchronisation, subject to app-store requirements.
- Which Lovable changes can flow to mobile automatically, which need a build/release, and how changes are tested.
- Separate development branch, staging environment, regression testing, release ownership and rollback process.
- Website-only marketing/editorial routes and social profile links should not be required for the native scanner experience.

Architecture and release approach remain proposals until agreed and validated; no native framework has been selected in this change.

## Existing scanner boundary

`src/features/scanner/services/nativeScanner.ts` explicitly describes a future Capacitor ML Kit implementation. Its support and permission methods currently return false. `scanner.ts` selects it in a native Capacitor runtime. Implement and test this boundary before treating native scanning as ready. See [mobile workspace](../../mobile/README.md).
