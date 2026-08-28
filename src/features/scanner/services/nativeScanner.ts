import type { BarcodeScanner } from "../types";

/**
 * Placeholder for the Capacitor ML Kit implementation
 * (@capacitor-mlkit/barcode-scanning). It is intentionally inert on the web:
 * the app selects it only when a native Capacitor runtime is present, so the
 * UI never changes when the native build lands.
 */
export function createNativeBarcodeScanner(): BarcodeScanner {
  return {
    attach() {},
    async isSupported() {
      return false;
    },
    async requestPermission() {
      return false;
    },
    async start(_onDetected, onError) {
      onError?.(new Error("Native scanner is not available in this runtime"));
    },
    async stop() {},
    async isTorchAvailable() {
      return false;
    },
    async setTorch() {},
  };
}

export function isNativeRuntime(): boolean {
  const cap = (globalThis as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
    .Capacitor;
  return !!cap?.isNativePlatform?.();
}
