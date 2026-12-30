import { NativeModules, Platform } from "react-native";
import type * as PurchasesModule from "react-native-purchases";

import { confirmApplePurchase } from "./api.gen";

// Null in Quick view, on Android and on installs made before buying was added, so nothing crashes there.
const Store: typeof PurchasesModule | null = Platform.OS === "ios" && NativeModules["RNPurchases"] ? require("react-native-purchases") : null;

export const canBuyHere = Store !== null;

type StoreProduct = PurchasesModule.PurchasesStoreProduct;
let signedInAs: string | null = null;

/** Ties the purchase to the Sláinte account, so it opens on the website and on the next phone too. */
async function open(storeKey: string, userId: string) {
  if (!Store) throw new Error("Buying is not available here");
  if (signedInAs === null) Store.default.configure({ apiKey: storeKey, appUserID: userId });
  else if (signedInAs !== userId) await Store.default.logIn(userId);
  signedInAs = userId;
  return Store;
}

export async function lifetimeProduct(offer: { storeKey: string; productId: string }, userId: string): Promise<StoreProduct | null> {
  const store = await open(offer.storeKey, userId);
  const found = await store.default.getProducts([offer.productId], store.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  return found.find((p) => p.identifier === offer.productId) ?? null;
}

/** Asks the server what the account owns now. The server asks Apple's record, so a slow record is asked about again. */
async function confirm(): Promise<boolean> {
  for (let i = 0; i < 4; i += 1) {
    if (i > 0) await new Promise<void>((done) => setTimeout(() => done(), 1500 * i));
    try {
      if ((await confirmApplePurchase()).isMember) return true;
    } catch {
      // Asked again below.
    }
  }
  return false;
}

/** member: Sláinte+ is open. unchecked: Apple took the payment and the server has not confirmed it yet. */
export type BuyResult = "member" | "cancelled" | "waiting" | "unchecked" | "failed";

export async function buyLifetime(storeKey: string, userId: string, product: StoreProduct): Promise<BuyResult> {
  try {
    const store = await open(storeKey, userId);
    await store.default.purchaseStoreProduct(product);
  } catch (error) {
    const e = error as { userCancelled?: boolean | null; code?: string };
    if (e.userCancelled) return "cancelled";
    // Ask to Buy: a parent has to approve it first.
    if (Store && e.code === Store.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return "waiting";
    return "failed";
  }
  return (await confirm()) ? "member" : "unchecked";
}

/** "none" when this Apple Account has never bought Sláinte+. */
export async function restoreLifetime(storeKey: string, userId: string, productId: string): Promise<"member" | "none" | "failed"> {
  let owns = false;
  try {
    const store = await open(storeKey, userId);
    const info = await store.default.restorePurchases();
    owns = info.nonSubscriptionTransactions.some((t) => t.productIdentifier === productId);
  } catch {
    return "failed";
  }
  if (!owns) return "none";
  return (await confirm()) ? "member" : "failed";
}
