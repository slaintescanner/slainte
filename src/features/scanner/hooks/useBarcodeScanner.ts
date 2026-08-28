import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createBarcodeScanner } from "../services/scanner";
import { validateBarcode, type ScannerState } from "../types";
import { track } from "@/lib/analytics";

type LookupFn = (barcode: string) => Promise<"found" | "not_found" | "error">;

export function useBarcodeScanner(lookup: LookupFn) {
  const scanner = useMemo(() => createBarcodeScanner(), []);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasScannedRef = useRef(false);
  const [state, setState] = useState<ScannerState>("idle");
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const stop = useCallback(async () => {
    await scanner.stop().catch(() => {});
    setTorchOn(false);
  }, [scanner]);

  const runLookup = useCallback(
    async (barcode: string) => {
      setState("looking_up");
      track("product_lookup_started");
      const result = await lookup(barcode);
      if (result === "found") {
        track("product_found");
        setState("found");
      } else if (result === "not_found") {
        track("product_not_found");
        setState("not_found");
      } else {
        track("product_lookup_failed");
        setState("error");
      }
    },
    [lookup],
  );

  const start = useCallback(async () => {
    hasScannedRef.current = false;
    scanner.attach(videoRef.current);

    if (!(await scanner.isSupported())) {
      setState("unsupported");
      return;
    }

    setState("requesting_permission");
    track("camera_permission_requested");
    const permitted = await scanner.requestPermission();
    if (!permitted) {
      track("camera_permission_denied");
      setState("permission_denied");
      return;
    }
    track("camera_permission_granted");

    setState("scanning");
    setTorchAvailable(await scanner.isTorchAvailable());

    await scanner.start(
      async (result) => {
        if (hasScannedRef.current) return;
        if (!validateBarcode(result.rawValue)) return;

        hasScannedRef.current = true;
        setState("detected");
        track("barcode_detected");

        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.(35);
        }

        await stop();
        await runLookup(result.rawValue.replace(/\D/g, ""));
      },
      () => setState("error"),
    );
  }, [runLookup, scanner, stop]);

  const submitManual = useCallback(
    async (value: string) => {
      const barcode = value.replace(/\D/g, "");
      if (!validateBarcode(barcode)) return false;
      hasScannedRef.current = true;
      await stop();
      await runLookup(barcode);
      return true;
    },
    [runLookup, stop],
  );

  const reset = useCallback(async () => {
    await stop();
    setState("idle");
    hasScannedRef.current = false;
  }, [stop]);

  const toggleTorch = useCallback(async () => {
    const next = !torchOn;
    await scanner.setTorch(next);
    setTorchOn(next);
  }, [scanner, torchOn]);

  // Stop the camera when the tab is hidden and on unmount.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        void scanner.stop().catch(() => {});
        setState((current) => (current === "scanning" ? "idle" : current));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      void scanner.stop().catch(() => {});
    };
  }, [scanner]);

  return {
    state,
    videoRef,
    start,
    stop,
    reset,
    submitManual,
    torchAvailable,
    torchOn,
    toggleTorch,
  };
}
