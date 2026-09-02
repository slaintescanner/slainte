/**
 * Irish reference data. Open databases carry Irish own-label products badly:
 * a scan often returns a bare product name with no brand and no store. The
 * barcode prefix and the pack name are enough to work out the retailer and the
 * brand, so Sláinte fills those in and always says it worked them out itself.
 *
 * This file is data, not logic. Adding another grocer is one entry.
 */

export interface IrishIdentity {
  /** True when the barcode or brand tells us this is an Irish market product. */
  irish: boolean;
  /** Retailer that owns the own-label range, when we can tell. */
  retailer?: string;
  /** Brand read off the pack name or the own-label range. */
  brand?: string;
}

interface PrefixEntry {
  prefix: string;
  retailer?: string;
  irish: boolean;
}

/**
 * GS1 prefixes. 539 is GS1 Ireland. The 408 and 405 ranges are the discounters'
 * own-label ranges, which are the ones the open databases miss most often.
 * 20 to 29 are in-store codes with no owner, so they are never called Irish.
 */
const PREFIXES: PrefixEntry[] = [
  { prefix: "539", irish: true },
  { prefix: "4088600", retailer: "Aldi Ireland", irish: true },
  { prefix: "4099100", retailer: "Aldi Ireland", irish: true },
  { prefix: "4061458", retailer: "Aldi Ireland", irish: false },
  { prefix: "4056489", retailer: "Lidl Ireland", irish: true },
  { prefix: "4056489", retailer: "Lidl Ireland", irish: true },
  { prefix: "20", irish: false },
  { prefix: "21", irish: false },
  { prefix: "22", irish: false },
  { prefix: "23", irish: false },
  { prefix: "24", irish: false },
  { prefix: "25", irish: false },
  { prefix: "26", irish: false },
  { prefix: "27", irish: false },
  { prefix: "28", irish: false },
  { prefix: "29", irish: false },
];

interface BrandEntry {
  /** Brand exactly as it should be shown. */
  brand: string;
  /** Retailer that owns it, when it is an own-label brand. */
  retailer?: string;
  /** Lower case terms that identify the brand in a product name. */
  terms: string[];
}

const BRANDS: BrandEntry[] = [
  { brand: "Clonbawn", retailer: "Aldi Ireland", terms: ["clonbawn"] },
  { brand: "Ballycastle", retailer: "Aldi Ireland", terms: ["ballycastle"] },
  { brand: "Specially Selected", retailer: "Aldi Ireland", terms: ["specially selected"] },
  { brand: "Coolree Creamery", retailer: "Lidl Ireland", terms: ["coolree"] },
  { brand: "Deluxe", retailer: "Lidl Ireland", terms: ["lidl deluxe"] },
  { brand: "Simply Better", retailer: "Dunnes Stores", terms: ["simply better"] },
  { brand: "Signature Tastes", retailer: "SuperValu", terms: ["signature tastes"] },
  { brand: "Avonmore", terms: ["avonmore"] },
  { brand: "Kerrygold", terms: ["kerrygold"] },
  { brand: "Dairygold", terms: ["dairygold"] },
  { brand: "Denny", terms: ["denny"] },
  { brand: "Brennans", terms: ["brennans", "brennan's"] },
  { brand: "Flahavan's", terms: ["flahavan"] },
  { brand: "Glenisk", terms: ["glenisk"] },
  { brand: "Barry's Tea", terms: ["barry's tea", "barrys tea"] },
  { brand: "Lyons Tea", terms: ["lyons tea"] },
  { brand: "Tayto", terms: ["tayto"] },
  { brand: "Jacob's", terms: ["jacob's", "jacobs cream cracker"] },
  { brand: "Cadbury Ireland", terms: ["cadbury ireland"] },
  { brand: "Ballymaloe", terms: ["ballymaloe"] },
  { brand: "Keogh's", terms: ["keogh"] },
  { brand: "Clonakilty", terms: ["clonakilty"] },
  { brand: "Connacht Gold", terms: ["connacht gold"] },
];

/** Words on a pack that say the product itself is Irish. */
const IRISH_TERMS = ["irish", "ireland", "éire", "eire"];

function digitsOnly(barcode: string): string {
  return barcode.replace(/\D/g, "");
}

/** Looks up the barcode prefix, longest prefix first so 4088600 beats 40. */
function matchPrefix(barcode: string): PrefixEntry | undefined {
  const digits = digitsOnly(barcode);
  const padded = digits.length === 12 ? `0${digits}` : digits;
  const candidates = [digits, padded, digits.replace(/^0+/, "")];
  return [...PREFIXES]
    .sort((a, b) => b.prefix.length - a.prefix.length)
    .find((entry) => candidates.some((code) => code.startsWith(entry.prefix)));
}

function matchBrand(text: string): BrandEntry | undefined {
  const haystack = text.toLowerCase();
  return BRANDS.find((entry) => entry.terms.some((term) => haystack.includes(term)));
}

/**
 * Works out whether a scan is an Irish product, which retailer owns the range,
 * and which brand is on the pack. Pure, no network, safe to call anywhere.
 */
export function identifyIrish(input: {
  barcode: string;
  name?: string | null | undefined;
  brand?: string | null | undefined;
  countries?: string[] | null | undefined;
}): IrishIdentity {
  const text = `${input.brand ?? ""} ${input.name ?? ""}`.trim();
  const brandMatch = matchBrand(text);
  const prefix = matchPrefix(input.barcode);
  const countryIrish = (input.countries ?? []).some((tag) => tag.toLowerCase().includes("ireland"));
  const nameIrish = IRISH_TERMS.some((term) => text.toLowerCase().includes(term));

  const identity: IrishIdentity = {
    irish: Boolean(prefix?.irish || countryIrish || nameIrish || brandMatch),
  };

  const retailer = brandMatch?.retailer ?? prefix?.retailer;
  if (retailer) identity.retailer = retailer;
  if (brandMatch && !input.brand) identity.brand = brandMatch.brand;

  return identity;
}

/** Retailer name for a barcode alone, used when there is no record at all. */
export function retailerForBarcode(barcode: string): string | undefined {
  return matchPrefix(barcode)?.retailer;
}
