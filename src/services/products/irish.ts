/**
 * Irish products: recognised Irish producers plus explicitly verified Irish
 * seafood brands. Barcode prefix (539) is deliberately not used: it only says
 * where the company registered. Retailer own-label is not inferred as Irish.
 * The badge identifies the Irish brand, not the location of every canning step.
 */
import { makerProfile } from "./makerProfiles";

const IRISH_PRODUCED_BRANDS =
  /\b(tayto|hunky dorys|o'?donnells|keogh'?s|largo|flahavan'?s|kerrygold|avonmore|glenisk|dubliner|brennans|barry'?s tea|denny|galtee|clonakilty|ballymaloe|cully ?(&|and) ?sully|chivers|odlums|kilmeaden|charleville|dairygold|connacht gold|tirlán|tirlan|ballygowan|tipperary water|club orange|butlers|lily o['’]?brien['’]?s|the happy pear|broderick'?s|kinvara|voya|seavite|ballyfree|green isle|goodfellas|batchelors|carrolls|brady'?s|mccambridge|pat the baker|irish pride|ballyhoura|boyne valley|knockanore|cashel blue|gubbeen|glenilen|mileeven|oatfield|feighery'?s farm|skelligs(?: chocolate)?|second street bakeshop|thanks plants|velvet cloud(?: sheep'?s milk)?|bia ?sol|forever health foods)\b/i;

/** All About (Galway kombucha and live soda), matched exactly so other "all about" brands are not caught. */
const IRISH_EXACT_BRANDS = /^(?:all about\.?( kombucha)?|thirst(?: life)?|super ?nature|mella['’]?s(?: fudge)?|joe['’]?s farm crisps|nob[oó]|bean (?:and|&) goose|hazel mountain(?: chocolate)?|lir(?: chocolates?)?|carol kinsella(?: chocolates)?|cleeve['’]?s(?: irish confection(?:e|a)ry)?|nibbed(?: cacao)?|guinness|baileys|melody['’]?s(?: food co)?|emerald (?:irish ice cream|irish|ice cream)|bánór|king of kefir)$/i;

/** Verified Irish seafood businesses; exact matches avoid unrelated "Shine" cleaners. */
const IRISH_SEAFOOD_BRANDS = /^(shines(?: seafood(?:s)?)?|shine['’]s(?: seafood(?:s)?)?|goatsbridge(?: trout(?: farm)?)?)$/i;

/** Food Academy Batch 1 makers confirmed Irish by the owner. Exact aliases only. */
const FOOD_ACADEMY_IRISH_BRANDS = new Set([
  "all real", "all real nutrition", "homespun", "thanks plants", "synerchi", "synerchi kombucha",
  "builin blasta", "kilbeggan organic", "kilbeggan organic foods", "nibbed", "joe's farm", "joe's farm crisps",
  "feighery's", "feighery's farm", "cultured food co", "cultured food company", "the cultured food company",
  "harry's nut butter", "dr coy's", "dr coy's positive eating", "drummully", "dromod",
  "naturally cordial", "wicklow rapeseed", "wicklow rapeseed oil", "union hall", "union hall smoked fish",
  "janet's just delicious", "janet's country fayre", "janets country fayre", "blakes always organic", "blake's always organic",
  "sushi king", "mcniffe's", "goodbrew", "good brew", "jack & eddie's", "jack and eddie's",
  "hassetts", "hassetts bakery", "durrus", "wild about", "king of kefir", "filligans", "rivesci",
  "mella's", "mella's fudge", "mella's irish butter fudge", "kerry kefir", "cabots", "cabots of westport",
  "isle of crackers", "otofu", "nutorious", "katie's kombucha", "nu infusions", "bia beirut",
  "little red's", "foxcovert", "bay biotics", "openhive", "open hive", "zaeire",
  "jo's absolute", "jo's absolute nutrition", "absolute nutrition", "roll it", "roll it pastry", "rosscarbery",
  "highbank", "highbank orchards", "good dairy", "malay kitchen", "skellig jam",
]);

function foodAcademyBrandKey(brand: string): string {
  return brand.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/’/g, "'").replace(/\./g, "").replace(/\s+/g, " ").trim();
}

/** Barcodes confirmed Irish by the owner while the brand is still unknown. */
const IRISH_BARCODES = new Set([
  "0040835256937",
  // Emerald Irish Ice Cream tubs, stored under the short brand "Emerald" (bare "Emerald" is also a US nut brand).
  "0299001000065", "0299001000072", "0299001000089", "0299001000096", "0299001000102", "0299001000119", "0299001000157",
]);

/** Production statements printed on the pack. Flavour or style words ("Irish cream", "Irish recipe") never match. */
const IRISH_ORIGIN_PHRASE =
  /\b(?:(?:produced|made|manufactured|grown|baked|brewed|distilled|crafted|handmade|hand made|packed|roasted|smoked|farmed|reared) (?:and \w+ )?in (?:the republic of )?ireland|product of (?:the republic of )?ireland|produce of (?:the republic of )?ireland|country of origin:? (?:the republic of )?ireland|origin:? (?:the republic of )?ireland|bord bia|guaranteed irish)\b/i;

/** An Irish county address (Republic only), e.g. "Co. Mayo". Northern counties are left out on purpose. */
const IRISH_COUNTY_ADDRESS =
  /\b(?:co\.?|county) (?:carlow|cavan|clare|cork|donegal|dublin|galway|kerry|kildare|kilkenny|laois|leitrim|limerick|longford|louth|mayo|meath|monaghan|offaly|roscommon|sligo|tipperary|waterford|westmeath|wexford|wicklow)\b/i;

/** Pack-label origin tags from Open Food Facts style sources. */
const IRISH_LABEL_TAG = /(?:^|:)(?:bord-bia|guaranteed-irish|made-in-ireland|produced-in-ireland|product-of-ireland|origin-ireland)/i;

/** True when label text states the product is produced in Ireland. */
export function hasIrishOriginStatement(text: string | null | undefined, labels?: readonly string[] | null): boolean {
  if (labels?.some((label) => IRISH_LABEL_TAG.test(label))) return true;
  if (!text) return false;
  const clean = text.replace(/\s+/g, " ");
  return IRISH_ORIGIN_PHRASE.test(clean) || IRISH_COUNTY_ADDRESS.test(clean);
}

export function isIrishProduct(product: {
  brand?: string | null | undefined;
  barcode?: string | null | undefined;
  ingredientsText?: string | null | undefined;
  nutriments?: { labels?: string[] | undefined } | null | undefined;
}): boolean {
  if (product.barcode && IRISH_BARCODES.has(product.barcode)) return true;
  if (hasIrishOriginStatement(product.ingredientsText, product.nutriments?.labels)) return true;
  const brand = (product.brand ?? "").trim().replace(/['’]\s+/g, "'");
  return FOOD_ACADEMY_IRISH_BRANDS.has(foodAcademyBrandKey(brand)) || makerProfile(brand)?.irish === true || IRISH_PRODUCED_BRANDS.test(brand) || IRISH_EXACT_BRANDS.test(brand) || IRISH_SEAFOOD_BRANDS.test(brand);
}
