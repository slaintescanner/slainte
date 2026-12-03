/**
 * EU Reference Intakes for an average adult, the same figures printed on Irish
 * and EU packs. Used only to explain what a value means for a day: none of this
 * feeds the Sláinte Score.
 */
export const REFERENCE_INTAKE = {
  energyKcal: 2000,
  sugars: 90,
  saturatedFat: 20,
  salt: 6,
  fat: 70,
  protein: 50,
  fibre: 30,
} as const;

/** Share of an adult's day used by 100 g of the product, as whole percent. */
export function percentOfDay(value: number, reference: number): number {
  return Math.round((value / reference) * 100);
}

/** Grey line under a nutrient row explaining the value in daily terms. */
export function dailyLine(percent: number, what: string): string {
  return `A 100 g portion is ${percent} percent of an adult's daily ${what}.`;
}

/** Same daily line for the per-serving view of the panel. */
export function servingLine(percent: number, what: string): string {
  return `One serving is ${percent} percent of an adult's daily ${what}.`;
}
