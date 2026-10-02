import { rowToProduct } from "@/services/products/productRow";
import { calculateCosmeticScore, isCosmeticProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { readFileSync } from "fs";
const c=new Map<string,number>(); let prods=0, affected=0;
for (const r of JSON.parse(readFileSync("/tmp/s/rows.json","utf8"))) { const p=rowToProduct(r);
 const sup=!isCosmeticProduct(p)&&isSupplementProduct(p);
 const s:any = isCosmeticProduct(p)?calculateCosmeticScore(p):sup?calculateSupplementScore(p):null; if(!s) continue; prods++;
 const u=s.ingredients.filter((e:any)=>!e.known); if(u.length) affected++;
 for(const e of u){const k=(sup?"S:":"C:")+e.displayName.toLowerCase(); c.set(k,(c.get(k)??0)+1);} }
console.log("products",prods,"affected",affected,"distinct",c.size);
console.log([...c].sort((a,b)=>b[1]-a[1]).slice(0,80).map(([k,v])=>v+" "+k).join("\n"));
