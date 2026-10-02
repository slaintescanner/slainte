import { rowToProduct } from "@/services/products/productRow";
import { calculateCosmeticScore, isCosmeticProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { readFileSync } from "fs";
for (const r of JSON.parse(readFileSync("/tmp/s/rows.json","utf8"))) { const p=rowToProduct(r);
 const s:any = isCosmeticProduct(p)?calculateCosmeticScore(p):isSupplementProduct(p)?calculateSupplementScore(p):null; if(!s) continue;
 const u=s.ingredients.filter((e:any)=>!e.known).map((e:any)=>e.displayName); if(u.length) console.log(p.name,"=>",u.join(" | ")); }
