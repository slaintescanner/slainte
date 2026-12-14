import { useCallback, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { SláinteLogo } from "@/components/nura/logo";
import { useSession } from "@/hooks/use-session";
import { track } from "@/lib/analytics";
import { useBarcodeScanner } from "@/features/scanner/hooks/useBarcodeScanner";
import {
  BarcodeScannerView,
  ManualBarcodeEntry,
  ScannerControls,
  ScannerHeader,
  ScannerOverlay,
  ScannerStatus,
} from "@/features/scanner/components/ScannerParts";
import { getProductByBarcode, saveScan } from "@/services/products/products.functions";
import { lookupByBarcode } from "@/services/products/identify.functions";


const title = "Scan a product";
const description =
  "Scan a food or supplement barcode with Sláinte and see what is inside the product.";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `${title} | Sláinte` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://tryslainte.ie/scan" },
    ],
    links: [{ rel: "canonical", href: "https://tryslainte.ie/scan" }],
  }),
  component: ScanRoute,
});

function ScanRoute() {
  const { user, loading } = useSession();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[oklch(0.22_0.03_160)]">
        <p className="text-base font-bold text-white/70">Loading</p>
      </main>
    );
  }

  return user ? <ScannerScreen /> : <SignInGate />;
}

function SignInGate() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-5 py-16 text-center">
      <Link to="/" aria-label="Sláinte home">
        <SláinteLogo markClassName="h-10 w-10" wordClassName="text-2xl" />
      </Link>
      <h1 className="max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
        Sign in to start scanning
      </h1>
      <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
        An account keeps every scan in your history, so you can come back to a product later.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild className="h-12 rounded-full px-8 text-base font-bold">
          <Link to="/auth">Create your account</Link>
        </Button>
        <Button asChild variant="outline" className="h-12 rounded-full px-8 text-base font-bold">
          <Link to="/how-slainte-works">How Sláinte works</Link>
        </Button>
      </div>
    </main>
  );
}

function ScannerScreen() {
  const navigate = useNavigate();
  const lookupProduct = useServerFn(getProductByBarcode);
  const recordScan = useServerFn(saveScan);
  const searchBarcode = useServerFn(lookupByBarcode);


  const lookup = useCallback(
    async (barcode: string) => {
      try {
        const result = await lookupProduct({ data: { barcode } });
        if (!result.found) {
          if (result.reason === "not_found") {
            // The extra search happens here, while the scanner still says it is
            // finding the product. It is never presented as its own step.
            const searched = await Promise.race([
              searchBarcode({ data: { barcode } }).catch(() => null),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
            ]);
            if (searched?.ok) {
              await recordScan({ data: { barcode } }).catch(() => {});
              void navigate({ to: "/product/$barcode", params: { barcode } });
              return "found" as const;
            }
            void navigate({ to: "/product/$barcode", params: { barcode } });
            return "not_found" as const;
          }
          return "error" as const;
        }
        await recordScan({ data: { barcode } }).catch(() => {});
        void navigate({ to: "/product/$barcode", params: { barcode } });
        return "found" as const;
      } catch {
        return "error" as const;
      }
    },
    [lookupProduct, navigate, recordScan, searchBarcode],
  );


  const {
    state,
    videoRef,
    start,
    stop,
    reset,
    submitManual,
    torchAvailable,
    torchOn,
    toggleTorch,
  } = useBarcodeScanner(lookup);

  useEffect(() => {
    track("scanner_opened");
    void start();
    return () => {
      track("scanner_closed");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statusLine = () => {
    switch (state) {
      case "requesting_permission":
        return "Allow camera access to scan";
      case "scanning":
        return "Position the barcode inside the frame";
      case "detected":
        return "Barcode detected";
      case "looking_up":
        return "Finding your product...";
      case "not_found":
        return "We haven't seen this one before.";
      case "permission_denied":
        return "Camera access is needed to scan products.";
      case "unsupported":
        return "Camera scanning isn't available here.";
      case "error":
        return "Something went wrong with the scanner.";
      default:
        return "Starting the camera";
    }
  };

  const showRetry =
    state === "not_found" || state === "error" || state === "permission_denied";

  return (
    <main className="flex min-h-screen flex-col bg-[oklch(0.22_0.03_160)] text-white">
      <ScannerHeader
        onBack={async () => {
          await stop();
          void navigate({ to: "/dashboard" });
        }}
      />

      <BarcodeScannerView>
        <ScannerOverlay state={state} videoRef={videoRef} />

        {state === "scanning" ? (
          <ScannerStatus>Position the barcode inside the frame</ScannerStatus>
        ) : (
          <ScannerStatus>{statusLine()}</ScannerStatus>
        )}

        {showRetry && (
          <Button
            onClick={async () => {
              await reset();
              void start();
            }}
            className="h-12 rounded-full px-8 text-base font-bold"
          >
            Scan again
          </Button>
        )}

        {torchAvailable && state !== "requesting_permission" && state !== "idle" && (
          <ScannerControls onTorch={toggleTorch} torchOn={torchOn} />
        )}

        <ManualBarcodeEntry onSubmit={submitManual} disabled={state === "looking_up"} />
      </BarcodeScannerView>

    </main>
  );
}
