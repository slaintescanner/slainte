export type BarcodeFormat = "ean-8" | "ean-13" | "upc-a" | "upc-e";

export interface ScannedBarcode {
  rawValue: string;
  format: BarcodeFormat | string;
}

export type ScannerState =
  | "idle"
  | "requesting_permission"
  | "scanning"
  | "detected"
  | "looking_up"
  | "found"
  | "not_found"
  | "permission_denied"
  | "unsupported"
  | "error";

export interface BarcodeScanner {
  /** Web implementations render into this element. Native implementations ignore it. */
  attach(video: HTMLVideoElement | null): void;
  isSupported(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  start(
    onDetected: (barcode: ScannedBarcode) => void,
    onError?: (error: unknown) => void,
  ): Promise<void>;
  stop(): Promise<void>;
  isTorchAvailable(): Promise<boolean>;
  setTorch(enabled: boolean): Promise<void>;
}

/** Minimal client-side validation. Canonicalisation lives in the product layer. */
export function validateBarcode(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return [8, 12, 13, 14].includes(digits.length);
}
