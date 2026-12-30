import { requireOptionalNativeModule } from "expo";
import { useIsFocused } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef } from "react";
import { Linking, Platform, Text, View } from "react-native";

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

function Live({ onScan }: { onScan: (barcode: string) => void }) {
  const cam = camera!;
  const [permission, request] = cam.useCameraPermissions();
  const focused = useIsFocused();
  const last = useRef({ code: "", at: 0 });

  if (!permission) return <Panel>{null}</Panel>;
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
      {focused ? (
        <cam.CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
          onBarcodeScanned={({ data }) => {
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
