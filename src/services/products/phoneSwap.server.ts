import type { z } from "zod/v4";
import { Band, type SwapCard } from "@/lib/api-schemas/product";
import type { Swap } from "@/services/recommend/engine";
import { shortProductName } from "./displayName";
import { isIrishProduct } from "./irish";

/** One Better Swap as the phone app shows it, with the site's title and Irish rules. */
export function toSwapCard(s: Swap): z.input<typeof SwapCard> {
  const band = Band.safeParse(s.band);
  return {
    barcode: s.barcode,
    name: shortProductName(s) || s.name,
    brand: s.brand,
    imageUrl: s.imageUrl?.startsWith("https://") ? s.imageUrl : null,
    score: s.score,
    band: band.success ? band.data : null,
    gain: s.gain,
    reasons: s.reasons,
    cautions: s.cautions ?? [],
    irish: isIrishProduct(s),
  };
}
