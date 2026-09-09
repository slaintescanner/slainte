import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
for (const c of process.argv.slice(2)) { const p:any = await lookupProduct(c); console.log(c, p?.imageUrl); }
