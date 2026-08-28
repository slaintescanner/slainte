import type { BarcodeScanner } from "../types";
import { createNativeBarcodeScanner, isNativeRuntime } from "./nativeScanner";
import { createWebBarcodeScanner } from "./webScanner";

/** The UI only ever sees the BarcodeScanner interface. */
export function createBarcodeScanner(): BarcodeScanner {
  return isNativeRuntime() ? createNativeBarcodeScanner() : createWebBarcodeScanner();
}
