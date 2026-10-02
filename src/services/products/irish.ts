/**
 * Irish products: barcode registered with GS1 Ireland (539 prefix) or a
 * brand known to be Irish. Decides the shamrock shown next to the brand.
 */
const IRISH_BRANDS =
  /\b(tayto|king|hunky dorys|o'?donnells|keogh'?s|largo|flahavan'?s|kerrygold|avonmore|glenisk|dubliner|brennans|barry'?s tea|lyons|jacob'?s|denny|galtee|clonakilty|superquinn|ballymaloe|cully ?& ?sully|chivers|odlums|siúcra|siucra|kilmeaden|charleville|dairygold|connacht gold|tirlán|tirlan|glanbia|ballygowan|tipperary|club|cadbury ireland|butlers|lily o'?brien'?s|the happy pear|irish oaty|broderick'?s|kinvara|voya|human\+kind|seavite|ballyfree|green isle|shamrock|mi wadi|batchelors|goodfellas|ballymore|carrolls|brady'?s|mccambridge|pat the baker|irish pride|dunnes stores|supervalu|bia|ballyhoura|boyne valley|wexford|knockanore|cashel blue|gubbeen|achill|ballinwillin|oatfield)\b/i;

export function isIrishProduct(product: { barcode: string; brand?: string | undefined; name?: string }): boolean {
  const code = product.barcode.replace(/\D/g, "").replace(/^0+/, "").padStart(13, "0");
  if (code.startsWith("539")) return true;
  return IRISH_BRANDS.test(product.brand ?? "");
}
