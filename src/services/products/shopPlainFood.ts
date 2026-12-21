/**
 * Fresh single-ingredient foods carry a nutrition table but no ingredient list,
 * because the name is the ingredient (EU 1169/2011, article 19). A shop page for
 * one of them is scored with that one ingredient stated. The name must end in the
 * food itself, so a marinated, flavoured or mixed product still needs its list.
 */
const PACK =
  /\([^)]*\)|\b\d+(?:[.,]\d+)?\s?(?:kg|g|ml|cl|l|ltr|litres?|oz|lb|pack|pk|piece|pieces)\b|\b(?:\d+\s?x|x\s?\d+)\b/gi;
// Words about the pack or the butchering, which leave the food what it is.
const CONTAINER =
  /\b(?:squeezy|squeezable|jar|bottle|carton|tub|tray|pack|liquid|loose|multipack|bone[- ]in|on the bone|boneless|skinless|skin[- ]on|french trimmed|28 day aged|dry aged)\b/gi;
// "Roast" after the meat is a raw joint for roasting; before it, the meat is already cooked.
const MADE_UP =
  /\b(?:dairy milk|lactose|protein|fortified|vitamin|marinated|marinade|breaded|battered|seasoned|flavou?red|smoked|stuffed|coated|glazed|cured|cooked|roasted|roast (?:beef|chicken|turkey|lamb|pork|ham)|corned|pulled|sauce|curry|kiev|goujons?|nuggets?|burgers?|sausages?|rashers?|bacon|ham|pudding|chocolate|easter|scotch|creme|shake|drink|powder|powdered|condensed|evaporated|malted|oat|almond|soya?|coconut|hazelnut|cashew|plant|pea|cake|bread|loaf|roll|biscuits?|bars?|cereal|granola|mustard|dressing|spread|butter|yogh?urt|ice cream|sour(?:ed)? cream|salad cream|cream (?:of|cheese|crackers?|liqueur|soda|cakes?|buns?|eggs?)|whipped|squirty|aerosol|spray|cooking|light|lite|alternative|hand|face|body|sun|shaving|skin|cheese|custard|pasta|noodles?|pizza|pies?|soup|mix|kit|meal|salad|with|and|in)\b|&|\+/i;

// Raw cuts with added flavours still need a printed ingredient list. Honey itself remains a plain food.
const ADDED_FLAVOUR = /\b(?:elmlea|bbq|barbecue|sticky|style|teriyaki|fajita|chilli|chili|spiced|peppered|garlic|rosemary|herbs?|honey|lemon|mint|piri|peri|sweet|hot|spicy|basted|ready to roast)\b/i;
const CUT = "steaks?|mince|joint|roast|brisket|silverside|topside|housekeeper'?s cut|pieces|strips|ribs?|rib roast|round roast|shin|cheeks?";
const FOODS: Array<[RegExp, string]> = [
  [/\bmilk$/i, "Milk"],
  [/\beggs$/i, "Eggs"],
  [/\bhoney$/i, "Honey"],
  // Cream needs the word that says which fresh cream it is, so no cosmetic or dessert gets through.
  [/\b(?:fresh|double|single|whipping|pouring|clotted|heavy|dairy)(?: irish)? cream$/i, "Cream"],
  [/\b(?:extra virgin |virgin )?olive oil$/i, "Olive oil"],
  [/\b(?:rapeseed|sunflower) oil$/i, "Vegetable oil"],
  [
    new RegExp(
      `\\bbeef\\b.*\\b(?:${CUT})$|\\b(?:diced|stewing|minced|lean|roasting|steak) beef$|\\b(?:sirloin|striploin|rib ?eye|t-bone|fillet|rump|round|minute|feather ?blade) steaks?$|\\b(?:housekeeper'?s cut|silverside|topside|brisket)$`,
      "i",
    ),
    "Beef",
  ],
  [
    /\bchicken\b.*\b(?:fillets?|breasts?|thighs?|drumsticks?|wings?|legs?|mince|crown|pieces|strips)$|\b(?:whole|diced|minced) chicken$/i,
    "Chicken",
  ],
  [/\bturkey\b.*\b(?:fillets?|breasts?|mince|steaks?|crown|joint|roast)$|\b(?:whole|diced|minced) turkey$/i, "Turkey"],
  [
    /\blamb\b.*\b(?:chops?|cutlets?|mince|steaks?|shanks?|legs?|shoulder|rack|joint|roast|pieces)$|\b(?:leg|shoulder|rack) of lamb$|\b(?:diced|minced|stewing) lamb$/i,
    "Lamb",
  ],
  [
    /\bpork\b.*\b(?:chops?|steaks?|loin|mince|fillets?|belly|shoulder|legs?|joint|roast|ribs?|pieces)$|\b(?:diced|minced) pork$/i,
    "Pork",
  ],
  [/\bsalmon\b.*\b(?:darnes?|fillets?)$|\bside of salmon$/i, "Salmon"],
  [/\b(?:cod|haddock|hake|whiting|plaice|sea bass|trout)\b.*\bfillets?$/i, "Fish"],
  [/\b(?:basmati|long grain|brown|white|jasmine|wholegrain) rice$/i, "Rice"],
  [/\b(?:granulated|caster|demerara) sugar$/i, "Sugar"],
];

/** The one ingredient a plainly named fresh food consists of, or null when the name does not settle it. */
export function singleIngredientFood(name: string): string | null {
  const plain = name.replace(PACK, " ").replace(CONTAINER, " ").replace(/\s+/g, " ").trim();
  if (plain.length < 3 || MADE_UP.test(plain)) return null;
  for (const [pattern, ingredient] of FOODS) {
    if (pattern.test(plain)) return ingredient !== "Honey" && ADDED_FLAVOUR.test(plain) ? null : ingredient;
  }
  return null;
}

/**
 * A panel that leaves out saturates because there is next to no fat. Saturates are
 * part of the fat, so the fat figure is the most they can be: used only at 0.5 g or
 * under, the level a pack may call fat free.
 */
export function withTraceSaturates(nutriments: Record<string, number>): Record<string, number> {
  const fat = nutriments["fat_100g"];
  if (nutriments["saturated-fat_100g"] !== undefined || fat === undefined || fat > 0.5)
    return nutriments;
  return { ...nutriments, "saturated-fat_100g": fat };
}
