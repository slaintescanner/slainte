import { readFileSync, writeFileSync } from "fs";
import { rowToProduct } from "@/services/products/productRow";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { calculateFoodScore as oldScore } from "@/services/score/foodScore.old.tmp";
import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { isSupplementProduct } from "@/services/score/supplementScore";
const rows = readFileSync("/tmp/rules/products.jsonl","utf8").trim().split("\n").map(l=>JSON.parse(l));
let food=0, oldScored=0, gated=0, moved=0, bandChanged=0, critical=0, maxDrop=0; const deltas:any[]=[]; const gatedEx:any[]=[]; const crit:any[]=[];
const why=(p:any)=>{const n=p.nutriments;const m=[];for(const k of ["energyKcal100g","sugars100g","saturatedFat100g","salt100g"]) if(typeof n[k]!=="number")m.push(k.replace("100g",""));if(!(p.ingredientsText??"").trim())m.push("ingredients");if(!p.category&&!(n.categoryTags?.length))m.push("category");return m.join("+")};
for (const r of rows){ let p; try{p=rowToProduct(r)}catch{continue}
  if(isCosmeticProduct(p)||isSupplementProduct(p)) continue;
  const n=p.nutriments; const oldOk=[n.energyKcal100g,n.sugars100g,n.saturatedFat100g,n.salt100g].some(v=>typeof v==="number");
  if(!oldOk) continue; food++; oldScored++;
  const o=oldScore(p);
  if(!meetsFoodMinimumData(p)){gated++; gatedEx.push({b:p.barcode,name:p.name,brand:p.brand,old:o.score,missing:why(p)});continue;}
  const s=calculateFoodScore(p); const d=s.score-o.score;
  if(d!==0){moved++; deltas.push({b:p.barcode,name:p.name,brand:p.brand,old:o.score,new:s.score,d,fibre:n.fibre100g,ob:o.band,nb:s.band});}
  if(o.band!==s.band) bandChanged++;
  if(s.criticalFlag){critical++; crit.push({b:p.barcode,name:p.name,brand:p.brand,score:s.score,band:s.band})}
}
deltas.sort((a,b)=>a.d-b.d);
const missCounts:Record<string,number>={}; for(const g of gatedEx) missCounts[g.missing]=(missCounts[g.missing]??0)+1;
writeFileSync("/tmp/rules/out.json",JSON.stringify({deltas,gatedEx,crit},null,1));
console.log({food,gated,moved,bandChanged,critical,minDelta:deltas[0]?.d,hist:Object.entries(deltas.reduce((a:any,x)=>(a[x.d]=(a[x.d]??0)+1,a),{}))});
console.log(Object.entries(missCounts).sort((a,b)=>b[1]-a[1]).slice(0,8));
console.log("band changes:",deltas.filter(x=>x.ob!==x.nb).slice(0,12));
console.log("critical good+:",crit.filter(c=>c.score>=50).slice(0,10));
console.log("gated formerly high:",gatedEx.filter(g=>g.old>=75).slice(0,10), gatedEx.filter(g=>g.old>=75).length);
