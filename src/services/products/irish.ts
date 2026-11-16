/**
 * Irish products: brands that actually produce in Ireland. Barcode prefix
 * (539) is deliberately not used — it only says where the company registered.
 * Retailer own-label and Irish-owned brands made abroad are left out.
 */
const IRISH_PRODUCED_BRANDS =
  /\b(tayto|hunky dorys|o'?donnells|keogh'?s|largo|flahavan'?s|kerrygold|avonmore|glenisk|dubliner|brennans|barry'?s tea|denny|galtee|clonakilty|ballymaloe|cully ?(&|and) ?sully|chivers|odlums|kilmeaden|charleville|dairygold|connacht gold|tirlán|tirlan|ballygowan|tipperary water|club orange|butlers|lily o'?brien'?s|the happy pear|broderick'?s|kinvara|voya|seavite|ballyfree|green isle|goodfellas|batchelors|carrolls|brady'?s|mccambridge|pat the baker|irish pride|ballyhoura|boyne valley|knockanore|cashel blue|gubbeen|glenilen|mileeven|oatfield)\b/i;

/** All About (Galway kombucha and live soda), matched exactly so other "all about" brands are not caught. */
const IRISH_EXACT_BRANDS = /^all about\.?( kombucha)?$/i;

export function isIrishProduct(product: { brand?: string | undefined }): boolean {
  const brand = (product.brand ?? "").trim();
  return IRISH_PRODUCED_BRANDS.test(brand) || IRISH_EXACT_BRANDS.test(brand);
}
