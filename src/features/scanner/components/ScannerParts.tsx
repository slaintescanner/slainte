import { useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, Flashlight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ScannerState } from "../types";

export function ScannerHeader({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center justify-between px-5 pt-6 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-white/90 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back
      </button>
      <span className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">
        Scan a product
      </span>
      <span className="w-12" aria-hidden />
    </div>
  );
}

export function BarcodeScannerView({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-8 overflow-hidden px-6 py-8">
      {children}
    </div>
  );
}

/**
 * The camera picture lives inside the frame only: the video is clipped to the
 * rounded box, so the rest of the screen stays the calm Sláinte green.
 */
export function ScannerOverlay({
  state,
  videoRef,
}: {
  state: ScannerState;
  videoRef?: RefObject<HTMLVideoElement | null>;
}) {
  const detected = state === "detected" || state === "looking_up" || state === "found";
  return (
    <div
      className={`relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-3xl border-4 bg-black/40 transition-colors duration-300 ${
        detected ? "border-primary" : "border-white/70"
      }`}
    >
      {videoRef ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          playsInline
          muted
        />
      ) : null}
      {state === "scanning" && (
        <span className="absolute left-4 right-4 top-1/2 z-10 h-1 -translate-y-1/2 rounded-full bg-primary/80 nura-scan-sweep" />
      )}
    </div>
  );
}


export function ScannerStatus({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-sm text-center text-base font-bold leading-snug text-white">{children}</p>
  );
}

export function ScannerControls({
  onTorch,
  torchOn,
}: {
  onTorch: () => void;
  torchOn: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onTorch}
      aria-pressed={torchOn}
      className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors ${
        torchOn ? "border-primary bg-primary text-primary-foreground" : "border-white/70 text-white"
      }`}
    >
      <Flashlight className="h-4 w-4" aria-hidden />
      Flash
    </button>
  );
}

export function ManualBarcodeEntry({
  onSubmit,
  disabled,
}: {
  onSubmit: (value: string) => Promise<boolean>;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-bold text-white/80 underline underline-offset-4 transition-colors hover:text-white"
      >
        Enter barcode manually
      </button>
    );
  }

  return (
    <form
      className="w-full max-w-sm space-y-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        const ok = await onSubmit(value);
        if (!ok) setError("Enter 8, 12, 13 or 14 digits.");
      }}
    >
      <Input
        inputMode="numeric"
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Barcode number"
        className="h-11 bg-white text-base text-foreground placeholder:text-muted-foreground"
        aria-label="Barcode number"
      />
      {error && <p className="text-sm font-semibold text-white">{error}</p>}
      <Button type="submit" disabled={disabled} className="h-11 w-full text-base font-bold">
        Find product
      </Button>
    </form>
  );
}
