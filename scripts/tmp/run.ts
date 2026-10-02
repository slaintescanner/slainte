import { readFileSync, writeFileSync } from "fs";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { rowToProduct } from "@/services/products/productRow";
const rows = JSON.parse(readFileSync("/tmp/rows.json","utf8"));
const q=(v:any)=>v==null?"null":`'${String(v).replace(/'/g,"''")}'`;
const me="d91804c1-0187-4036-b233-41004dd44496"; let sql="";
for (const r of rows) { const p=rowToProduct(r); if(isCosmeticProduct(p)||!isSupplementProduct(p)) continue; const s=calculateSupplementScore(p); console.log(r.barcode,r.name,"|",s?`${s.score} ${s.band}`:"unscored");
 if(!s) continue;
 sql+=`insert into scans(user_id,barcode,product_name,brand,image_url,score,score_breakdown) values('${me}',${q(r.barcode)},${q(r.name)},${q(r.brand)},${q(r.image_url)},${s.score},'{}');\nupdate products set score=${s.score} where barcode=${q(r.barcode)};\n`;
 if(r.barcode==="8006540687383") sql+=`update scans set score=${s.score} where barcode='8006540687383' and user_id<>'${me}';\n`;
}
writeFileSync("/tmp/ins.sql",sql);
