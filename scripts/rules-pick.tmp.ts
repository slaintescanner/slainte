import { readFileSync } from "fs";
import { rowToProduct } from "@/services/products/productRow";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { calculateFoodScore as oldScore } from "@/services/score/foodScore.old.tmp";
import { foodHeadline } from "@/services/score/oneLiner";
const want=process.argv.slice(2);
for (const l of readFileSync("/tmp/rules/products.jsonl","utf8").split("\n")){ if(!l) continue; const r=JSON.parse(l);
 if(!want.includes(r.barcode) && !want.some(w=>w.startsWith("~")&&(r.name+" "+r.brand).toLowerCase().includes(w.slice(1)))) continue;
 const p=rowToProduct(r); const o=oldScore(p); const ok=meetsFoodMinimumData(p); const s=ok?calculateFoodScore(p):null;
 console.log(JSON.stringify({b:p.barcode,n:p.name,br:p.brand,img:!!p.imageUrl,old:o.score,new:s?.score??null,band:s?.band,fib:p.nutriments.fibre100g,crit:s?.criticalFlag,high:s?.flaggedIngredients.filter(i=>i.concern==="high").map(i=>i.ingredient),line:s?foodHeadline(p,s):null}));
}
