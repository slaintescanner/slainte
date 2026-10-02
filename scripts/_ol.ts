import { execSync } from "child_process";
import { rowToProduct, PRODUCT_COLUMNS } from "../src/services/products/productRow";
import { calculateFoodScore } from "../src/services/score/foodScore";
import { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } from "../src/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "../src/services/score/supplementScore";
import { cosmeticOneLiner, foodHeadline, supplementOneLiner } from "../src/services/score/oneLiner";
import { bandFor } from "../src/services/score/thresholds";
const codes = process.argv.slice(2);
const sql = `select row_to_json(t) from (select ${PRODUCT_COLUMNS} from products where barcode in (${codes.map(c=>`'${c}'`).join(",")})) t`;
const rows = execSync(`psql -Atc "${sql}"`).toString().trim().split("\n").map(l=>JSON.parse(l));
for (const row of rows) {
  const p = rowToProduct(row);
  let s:any, line:string;
  if (isCosmeticProduct(p)) { s = calculateCosmeticScore(p); line = cosmeticOneLiner(s, isHouseholdProduct(p), bandFor(s.score).verdict); }
  else if (isSupplementProduct(p)) { s = calculateSupplementScore(p); if(!s){console.error("unscored",p.name);continue;} line = supplementOneLiner(s); }
  else { s = calculateFoodScore(p); line = foodHeadline(p, s); }
  console.log(JSON.stringify({b:p.barcode,n:p.name,brand:p.brand,img:p.imageUrl??null,score:s.score,band:s.band,line}));
}
