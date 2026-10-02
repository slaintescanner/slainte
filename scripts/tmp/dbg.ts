import { readFileSync } from "fs";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { rowToProduct } from "@/services/products/productRow";
const rows = JSON.parse(readFileSync("/tmp/rows.json","utf8"));
for (const b of ["0195515033411","5045095709815","5057172324224","0625273038729","5059604681585"]) { const r=rows.find((x:any)=>x.barcode===b); if(!r){console.log(b,"missing");continue}; const p=rowToProduct(r); console.log(b,p.name,"|",p.category,"| cos",isCosmeticProduct(p),"sup",isSupplementProduct(p),calculateSupplementScore(p)?.score,"|",(p.ingredientsText??"").slice(0,150)); }
