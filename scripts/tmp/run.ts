import { Client } from "pg";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { rowToProduct } from "@/services/products/productRow";
const c = new Client(); await c.connect();
const { rows } = await c.query(`select * from products where (category ~* 'supplement|vitamin' or name ~* 'capsule|softgel|tablet|gumm|omega|multivitamin|vitamin|collagen|fish oil') and ingredients_text is not null`);
const out:any[]=[];
for (const r of rows) { const p = rowToProduct(r as any); if (isCosmeticProduct(p)||!isSupplementProduct(p)) continue; const s=calculateSupplementScore(p); console.log(r.barcode, r.name, "|", s?.score ?? "unscored"); if(s) out.push({r,s}); }
if (process.argv[2]==="go") {
  const me="d91804c1-0187-4036-b233-41004dd44496";
  for (const {r,s} of out) {
    await c.query(`insert into scans(user_id,barcode,product_name,brand,image_url,score,score_breakdown) values($1,$2,$3,$4,$5,$6,'{}')`,[me,r.barcode,r.name,r.brand,r.image_url,s.score]);
    await c.query(`update products set score=$1 where barcode=$2`,[s.score,r.barcode]);
  }
  const ss = out.find(o=>o.r.barcode==="8006540687383");
  if (ss) await c.query(`update scans set score=$1 where barcode='8006540687383'`,[ss.s.score]);
  console.log("inserted",out.length);
}
await c.end();
