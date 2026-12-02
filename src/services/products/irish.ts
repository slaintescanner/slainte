/**
 * Irish products: recognised Irish producers plus explicitly verified Irish
 * seafood brands. Barcode prefix (539) is deliberately not used: it only says
 * where the company registered. Retailer own-label is not inferred as Irish.
 * The badge identifies the Irish brand, not the location of every canning step.
 */
import { makerProfile } from "./makerProfiles";

const IRISH_PRODUCED_BRANDS =
  /\b(tayto|hunky dorys|o'?donnells|keogh'?s|largo|flahavan'?s|kerrygold|avonmore|glenisk|dubliner|brennans|barry'?s tea|denny|galtee|clonakilty|ballymaloe|cully ?(&|and) ?sully|chivers|odlums|kilmeaden|charleville|dairygold|connacht gold|tirlán|tirlan|ballygowan|tipperary water|club orange|butlers|lily o'?brien'?s|the happy pear|broderick'?s|kinvara|voya|seavite|ballyfree|green isle|goodfellas|batchelors|carrolls|brady'?s|mccambridge|pat the baker|irish pride|ballyhoura|boyne valley|knockanore|cashel blue|gubbeen|glenilen|mileeven|oatfield|feighery'?s farm|skelligs(?: chocolate)?|second street bakeshop|thanks plants|velvet cloud(?: sheep'?s milk)?|bia ?sol)\b/i;

/** All About (Galway kombucha and live soda), matched exactly so other "all about" brands are not caught. */
const IRISH_EXACT_BRANDS = /^(?:all about\.?( kombucha)?|thirst(?: life)?|super ?nature|mella['’]?s(?: fudge)?|joe['’]?s farm crisps|nobó|nibbed(?: cacao)?|guinness|melody['’]?s(?: food co)?|emerald (?:irish ice cream|irish|ice cream))$/i;

/** Verified Irish seafood businesses; exact matches avoid unrelated "Shine" cleaners. */
const IRISH_SEAFOOD_BRANDS = /^(shines(?: seafood(?:s)?)?|shine['’]s(?: seafood(?:s)?)?|goatsbridge(?: trout(?: farm)?)?)$/i;

/** Barcodes confirmed Irish by the owner while the brand is still unknown. */
const IRISH_BARCODES = new Set([
  "0040835256937",
  // Emerald Irish Ice Cream tubs, stored under the short brand "Emerald" (bare "Emerald" is also a US nut brand).
  "0299001000065", "0299001000072", "0299001000089", "0299001000096", "0299001000102", "0299001000119",
]);

export function isIrishProduct(product: { brand?: string | null | undefined; barcode?: string | null | undefined }): boolean {
  if (product.barcode && IRISH_BARCODES.has(product.barcode)) return true;
  const brand = (product.brand ?? "").trim();
  return makerProfile(brand)?.irish === true || IRISH_PRODUCED_BRANDS.test(brand) || IRISH_EXACT_BRANDS.test(brand) || IRISH_SEAFOOD_BRANDS.test(brand);
}
