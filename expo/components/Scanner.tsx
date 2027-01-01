import { requireOptionalNativeModule } from "expo";
import { useIsFocused } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { success } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { radius } from "@/lib/theme";

// The camera is native: load it only where the phone has it, so a build without it still opens.
const cameraAvailable = Platform.OS !== "web" && !!requireOptionalNativeModule("ExpoCamera");
const camera: typeof import("expo-camera") | null = cameraAvailable ? require("expo-camera") : null;

const HEIGHT = 300;

// The site's scanner canvas, the same in light and dark.
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <View
      className="items-center justify-center gap-item bg-[#0d1f16] px-margin"
      style={{ height: HEIGHT, borderRadius: radius.hero, overflow: "hidden" }}
    >
      {children}
    </View>
  );
}

// How long the camera gets to start before the box says so and offers a retry.
const START_WAIT_MS = 5000;

/** Shown when the camera has not started: says so plainly instead of leaving an empty green box. */
function Stalled({ onRetry }: { onRetry: () => void }) {
  return (
    <Panel>
      <SymbolView {...symbolProps("barcode.viewfinder", { android: "barcode_scanner" })} tintColor="#79d32f" size={44} />
      <Text className="text-center text-[17px] font-semibold text-white">The camera did not start</Text>
      <Text className="text-center text-[15px] text-[#d7efc6]">
        Close any other app using the camera and try again. If Screen Time limits the camera, allow it in Settings. You can also type the barcode below.
      </Text>
      <View className="flex-row gap-stack">
        <Button className="bg-[#79d32f] active:bg-[#6cc226]" onPress={onRetry}>
          Try again
        </Button>
        <Button variant="tinted" onPress={() => void Linking.openSettings()}>
          Open Settings
        </Button>
      </View>
    </Panel>
  );
}

function Live({ onScan }: { onScan: (barcode: string) => void }) {
  const cam = camera!;
  const [permission, request, recheck] = cam.useCameraPermissions();
  const focused = useIsFocused();
  const last = useRef({ code: "", at: 0 });
  // Each retry mounts a fresh camera.
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [stalled, setStalled] = useState(false);
  const granted = !!permission?.granted;

  // Waiting on the permission answer or on the camera itself: give it a moment, then say so.
  const waiting = focused && !stalled && (!permission || (granted && !ready));
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setStalled(true), START_WAIT_MS);
    return () => clearTimeout(timer);
  }, [waiting, attempt]);

  // A camera the phone took away while Sláinte was in the background can come back blank: start a fresh one on return.
  useEffect(() => {
    let was = AppState.currentState;
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active" && was !== "active") {
        setStalled(false);
        setReady(false);
        setAttempt((n) => n + 1);
      }
      was = next;
    });
    return () => sub.remove();
  }, []);

  const retry = () => {
    setStalled(false);
    setReady(false);
    setAttempt((n) => n + 1);
    void recheck().catch(() => undefined);
  };

  if (stalled && (!permission || granted)) return <Stalled onRetry={retry} />;
  if (!permission) {
    return (
      <Panel>
        <Text className="text-center text-[15px] text-[#d7efc6]">Starting the camera</Text>
      </Panel>
    );
  }
  if (!permission.granted) {
    return (
      <Panel>
        <SymbolView {...symbolProps("barcode.viewfinder", { android: "barcode_scanner" })} tintColor="#79d32f" size={44} />
        <Text className="text-center text-[17px] font-semibold text-white">Point your camera at a barcode</Text>
        <Text className="text-center text-[15px] text-[#d7efc6]">
          {permission.canAskAgain
            ? "Sláinte uses the camera only to read barcodes. Nothing is recorded."
            : "Camera access is off for Sláinte. Turn it on in Settings, or type the barcode below."}
        </Text>
        {permission.canAskAgain ? (
          <Button className="bg-[#79d32f] active:bg-[#6cc226]" onPress={() => void request()}>
            Continue
          </Button>
        ) : <Button onPress={() => void Linking.openSettings()}>Open Settings</Button>}
      </Panel>
    );
  }
  return (
    <View style={{ height: HEIGHT, borderRadius: radius.hero, overflow: "hidden", backgroundColor: "#0d1f16" }}>
      {ready ? null : (
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
          <Text className="text-center text-[15px] text-[#d7efc6]">Starting the camera</Text>
        </View>
      )}
      {focused ? (
        <cam.CameraView
          key={attempt}
          style={{ flex: 1 }}
          facing="back"
          onCameraReady={() => setReady(true)}
          onMountError={() => setStalled(true)}
          barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
          onBarcodeScanned={({ data }) => {
            // A frame arriving proves the camera runs, even if the ready notice was missed.
            if (!ready) setReady(true);
            const now = Date.now();
            if (data === last.current.code && now - last.current.at < 3000) return;
            last.current = { code: data, at: now };
            success();
            onScan(data);
          }}
        />
      ) : null}
      <View pointerEvents="none" style={{ position: "absolute", left: 36, right: 36, top: 84, bottom: 84, borderRadius: 18, borderWidth: 3, borderColor: "#ffffff" }} />
    </View>
  );
}

/** The barcode scanner, or a plain statement of why it cannot run here. */
export function Scanner({ onScan }: { onScan: (barcode: string) => void }) {
  if (camera) return <Live onScan={onScan} />;
  return (
    <Panel>
      <SymbolView {...symbolProps("barcode.viewfinder", { android: "barcode_scanner" })} tintColor="#79d32f" size={44} />
      <Text className="text-center text-[17px] font-semibold text-white">The camera is not available here</Text>
      <Text className="text-center text-[15px] text-[#d7efc6]">On your phone this is the scanner. Type a barcode below to check a product now.</Text>
    </Panel>
  );
}
