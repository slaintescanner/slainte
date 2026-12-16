/**
 * Owner-reviewed trial: Irish craft chocolates that sat on the 24 Bad sweet
 * ceiling move into the Poor band, ordered by what each label shows (cocoa
 * share, list length, sugar). Scoped by barcode so other chocolate keeps its
 * existing ceiling. Never lowers a score.
 */
export const IRISH_CHOCOLATE_SCORES: Record<string, number> = {
  "5391530111256": 35, // Bean and Goose: 62% cacao, coffee, cardamom
  "0634158740350": 34, // Hazel Mountain spread: cacao beans first, high fibre
  "5391007016916": 32, // Skelligs Very Dark 70%
  "5391527260103": 30, // Nobó dairy free: coconut sugar, cashew butter
  "5099872016955": 29, // Lir almond and hazelnut truffles
  "5392000094352": 27, // Carol Kinsella milk: five ingredients
  "5390394017988": 26, // Lily O'Brien's caramel blend
  "5099877402661": 26, // Cleeve's macaroon
  // Owner-reviewed Irish crisps lifted just over the 49 dense-snack cap.
  "5011096005898": 50, // O'Donnells Salt & Vinegar: no MSG, real cider vinegar
  "5391528040292": 57, // Blanco Niño Chilli & Lime: owner-reviewed tortilla chips
  // Owner-reviewed Irish cream liqueur lifted just over the 20 alcohol cap.
  "5011013100156": 29, // Baileys Original Irish Cream
  // Owner-reviewed whole dried fruit: 92% dates, no refined sugar.
  "5713388063073": 71, // True Dates Sour Apple
  // Owner-reviewed Irish whey: move the published unflavoured label into Excellent.
  "5391530050890": 75, // Nuvion Unflavoured Whey Protein
  // Owner-reviewed clean-recipe mayonnaise: kitchen ingredients, no additives.
  "5099229003317": 46, // Ballymaloe Squeezy Mayo 300 g
};

export function irishChocolateScore(barcode: string, score: number): number {
  const reviewed = IRISH_CHOCOLATE_SCORES[barcode];
  return reviewed === undefined ? score : Math.max(score, reviewed);
}
