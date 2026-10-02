import { rowToProduct } from "@/services/products/productRow";
import { calculateSupplementScore } from "@/services/score/supplementScore";
import { calculateCosmeticScore } from "@/services/score/cosmeticScore";
import { readFileSync } from "fs";
for (const r of JSON.parse(readFileSync("/tmp/s/rows.json","utf8"))) { const p=rowToProduct(r); const s:any=(process.argv[2]==="c"?calculateCosmeticScore:calculateSupplementScore)(p); if(!s) continue;
 console.log("##",p.name,s.score, Object.keys(s).join(","));
 console.log(s.ingredients.filter((e:any)=>e.concern!=="none").map((e:any)=>`${e.displayName}:${e.concern}:${e.group??""}`).join("; ")); }
