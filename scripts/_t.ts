import { assessCosmeticIngredients } from "@/services/score/cosmeticIngredients";
console.log(assessCosmeticIngredients("Aqua, Calamine, Rosin, PPG - 18, C1 17200").map(e=>e.displayName+":"+e.known));
