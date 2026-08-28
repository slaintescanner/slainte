import type { BarcodeScanner, ScannedBarcode } from "../types";

const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"] as const;

type AnyDetector = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string; format: string }>>;
};

/**
 * Browser scanner. Prefers the Barcode Detection API (native or polyfill),
 * falls back to @zxing/browser. Frames never leave the device.
 */
export function createWebBarcodeScanner(): BarcodeScanner {
  let video: HTMLVideoElement | null = null;
  let stream: MediaStream | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let zxingControls: { stop: () => void } | null = null;
  let stopped = true;

  const getTrack = () => stream?.getVideoTracks()[0] ?? null;

  async function openCamera() {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
      audio: false,
    });
    if (video) {
      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      video.muted = true;
      await video.play().catch(() => {});
    }
  }

  async function createDetector(): Promise<AnyDetector | null> {
    try {
      await import("barcode-detector/polyfill");
      const Ctor = (globalThis as unknown as { BarcodeDetector?: new (opts: unknown) => AnyDetector })
        .BarcodeDetector;
      if (!Ctor) return null;
      return new Ctor({ formats: [...FORMATS] });
    } catch {
      return null;
    }
  }

  return {
    attach(element) {
      video = element;
    },

    async isSupported() {
      return (
        typeof navigator !== "undefined" &&
        !!navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === "function"
      );
    },

    async requestPermission() {
      try {
        await openCamera();
        return true;
      } catch {
        return false;
      }
    },

    async start(onDetected: (barcode: ScannedBarcode) => void, onError) {
      stopped = false;
      try {
        if (!stream) await openCamera();

        const detector = await createDetector();

        if (detector && video) {
          timer = setInterval(async () => {
            if (stopped || !video || video.readyState < 2) return;
            try {
              const results = await detector.detect(video);
              const first = results[0];
              if (first?.rawValue) {
                onDetected({ rawValue: first.rawValue, format: first.format });
              }
            } catch {
              /* transient decode failures are expected */
            }
          }, 250);
          return;
        }

        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        if (!video) throw new Error("No video element");
        zxingControls = await reader.decodeFromVideoDevice(undefined, video, (result) => {
          if (stopped || !result) return;
          onDetected({ rawValue: result.getText(), format: String(result.getBarcodeFormat()) });
        });
      } catch (error) {
        onError?.(error);
      }
    },

    async stop() {
      stopped = true;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      try {
        zxingControls?.stop();
      } catch {
        /* ignore */
      }
      zxingControls = null;
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
      if (video) video.srcObject = null;
    },

    async isTorchAvailable() {
      const track = getTrack();
      if (!track) return false;
      const capabilities = (
        track.getCapabilities as undefined | (() => Record<string, unknown>)
      )?.call(track);
      return !!capabilities && "torch" in capabilities;
    },

    async setTorch(enabled: boolean) {
      const track = getTrack();
      if (!track) return;
      try {
        await track.applyConstraints({
          advanced: [{ torch: enabled }],
        } as unknown as MediaTrackConstraints);
      } catch {
        /* device refused the torch constraint */
      }
    },
  };
}
