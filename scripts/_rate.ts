import { rowToProduct, PRODUCT_COLUMNS } from "@/services/products/productRow";
import { calculateFoodScore } from "@/services/score/foodScore";
import { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { cosmeticOneLiner, cosmeticTypeLine, foodHeadline, supplementOneLiner } from "@/services/score/oneLiner";
import { bandFor } from "@/services/score/thresholds";
import { readFileSync } from "fs";
const rows = JSON.parse(readFileSync("/tmp/s/rows.json","utf8"));
const have = new Set(readFileSync("/tmp/have.txt","utf8").split("\n"));
for (const r of rows) {
  if (have.has(r.barcode)) continue;
  const p = rowToProduct(r);
  let kind="", s:any=null, line:string|null=null;
  if (isCosmeticProduct(p)) { s=calculateCosmeticScore(p); kind="C"; if(!s) continue; line=cosmeticTypeLine(s,p)??cosmeticOneLiner(s,isHouseholdProduct(p),bandFor(s.score).verdict);}
  else if (isSupplementProduct(p)) { s=calculateSupplementScore(p); kind="S"; line=s?supplementOneLiner(s,p):null;}
  else { const n=p.nutriments; if([n.energyKcal100g,n.sugars100g,n.saturatedFat100g,n.salt100g].some(v=>typeof v==="number")){s=calculateFoodScore(p);kind="F";line=foodHeadline(p,s);} }
  if(!s) continue;
  const n=p.nutriments;
  console.log([kind,r.barcode,(p.brand??"").slice(0,18),p.name.slice(0,45),s.score,`p${n.protein100g??"-"} s${n.sugars100g??"-"} sf${n.saturatedFat100g??"-"} sw${s.sweetenerCount??"-"}`,line].join(" | "));
}
