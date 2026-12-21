import AsyncStorage from "@react-native-async-storage/async-storage";

import type { GetProductOutput } from "./api.gen";
import { keepNewest } from "./product-cache-rule";

type Product = NonNullable<GetProductOutput["product"]>;

// Products already opened on this phone, so a second scan shows at once and is refreshed behind.
const KEY = "slainte.products.v2";
const LIMIT = 40;

let cache: Record<string, { product: Product; at: number }> | null = null;
const ready = AsyncStorage.getItem(KEY)
  .then((raw) => {
    cache = raw ? (JSON.parse(raw) as typeof cache) : {};
  })
  .catch(() => {
    cache = {};
  });

export async function cachedProduct(barcode: string): Promise<Product | null> {
  await ready;
  return cache?.[barcode]?.product ?? null;
}

export function rememberProduct(product: Product) {
  void ready.then(() => {
    cache = keepNewest({ ...cache, [product.barcode]: { product, at: Date.now() } }, LIMIT);
    AsyncStorage.setItem(KEY, JSON.stringify(cache)).catch(() => {});
  });
}
