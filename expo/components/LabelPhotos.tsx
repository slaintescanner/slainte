import { requireOptionalNativeModule } from "expo";
import type { CameraView } from "expo-camera";
import { Image } from "expo-image";
import { useIsFocused } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { type GetProductOutput, scoreLabelPhotos } from "@/lib/api.gen";
import { impact, success } from "@/lib/haptics";
import { labelPhotoData, labelPictureSize } from "@/lib/label-photo";
import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";

type Product = NonNullable<GetProductOutput["product"]>;
interface Photo {
  uri: string;
  data: string;
}

// The camera is native: load it only where the phone has it, so a build without it still opens.
const cameraAvailable = Platform.OS !== "web" && !!requireOptionalNativeModule("ExpoCamera");
const camera: typeof import("expo-camera") | null = cameraAvailable ? require("expo-camera") : null;

const HEIGHT = 340;
const MAX_PHOTOS = 3;

function Panel({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  const c = useThemeColors();
  return (
    <View className="items-center justify-center gap-item bg-card px-margin" style={{ minHeight: 220, borderRadius: radius.hero, paddingVertical: 28 }}>
      <SymbolView {...symbolProps("camera")} tintColor={c.primary} size={40} />
      <Text className="text-center text-[17px] font-semibold text-foreground">{title}</Text>
      <Text className="text-center text-[15px] text-muted-foreground">{body}</Text>
      {children}
    </View>
  );
}

function Live({ barcode, known, onSaved }: { barcode: string; known: boolean; onSaved: (product: Product) => void }) {
  const cam = camera!;
  const c = useThemeColors();
  const [permission, request] = cam.useCameraPermissions();
  const focused = useIsFocused();
  const view = useRef<CameraView>(null);
  const [size, setSize] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  // The front comes first, as on the web, unless the product is already known by name and photo.
  const [front, setFront] = useState<Photo | null>(null);
  const [skipped, setSkipped] = useState(known);
  const [busy, setBusy] = useState<"photo" | "reading" | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The person has already asked to take a photo, so the system prompt follows without a second tap.
  const mustAsk = permission ? !permission.granted && permission.canAskAgain : false;
  useEffect(() => {
    if (mustAsk) void request();
  }, [mustAsk, request]);

  if (!permission) return <View className="bg-muted" style={{ height: HEIGHT, borderRadius: radius.hero }} />;
  if (!permission.granted) {
    return (
      <Panel
        title="Photograph the label"
        body={
          permission.canAskAgain
            ? "Sláinte uses the camera to read the ingredients and nutrition off the pack."
            : "Camera access is off for Sláinte. Turn it on in Settings to photograph the label."
        }
      >
        {permission.canAskAgain ? <Button onPress={() => void request()}>Continue</Button> : null}
      </Panel>
    );
  }

  const frontStep = !front && !skipped;
  const full = photos.length >= MAX_PHOTOS;

  const take = async () => {
    if (busy || (!frontStep && full) || !view.current) return;
    setBusy("photo");
    setError(null);
    try {
      const shot = await view.current.takePictureAsync({ base64: true, quality: 0.6, shutterSound: false });
      const data = labelPhotoData(shot?.base64);
      if (!shot || !data) {
        setError("That photo could not be used. Please take it again.");
        return;
      }
      impact();
      if (frontStep) setFront({ uri: shot.uri, data });
      else setPhotos((now) => [...now, { uri: shot.uri, data }].slice(0, MAX_PHOTOS));
    } catch {
      setError("The camera could not take that photo. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const read = async () => {
    if (busy || photos.length === 0) return;
    setBusy("reading");
    setError(null);
    try {
      const result = await scoreLabelPhotos({ barcode, images: photos.map((p) => p.data), ...(front ? { front: front.data } : {}) });
      if (result.status === "saved" && result.product) {
        success();
        onSaved(result.product);
        return;
      }
      setError(result.message ?? "Could not read that label. Try a sharper photo.");
    } catch {
      setError("The photos could not be sent. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  };

  const hint = frontStep
    ? "First, the front of the pack, so Sláinte has its name and a photo."
    : photos.length === 0
      ? "Now the back: get the ingredients and the nutrition table in the frame."
      : full
        ? "That is all the label photos."
        : "Add another if the ingredients and nutrition are on different sides.";
  const thumbs = [
    ...(front ? [{ photo: front, label: "front photo", remove: () => setFront(null) }] : []),
    ...photos.map((p, i) => ({ photo: p, label: `label photo ${i + 1}`, remove: () => setPhotos((now) => now.filter((x) => x.uri !== p.uri)) })),
  ];

  return (
    <View className="gap-item">
      <View className="bg-muted" style={{ height: HEIGHT, borderRadius: radius.hero, overflow: "hidden" }}>
        {focused ? (
          <cam.CameraView
            ref={view}
            style={{ flex: 1 }}
            facing="back"
            {...(size ? { pictureSize: size } : {})}
            onCameraReady={() => {
              setReady(true);
              view.current
                ?.getAvailablePictureSizesAsync()
                .then((sizes) => setSize(labelPictureSize(sizes)))
                .catch(() => {});
            }}
          />
        ) : null}
      </View>

      <Text className="text-[15px] text-muted-foreground">{hint}</Text>

      {thumbs.length > 0 ? (
        <View className="flex-row gap-item">
          {thumbs.map((t) => (
            <Pressable
              key={t.photo.uri}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${t.label}`}
              disabled={busy !== null}
              onPress={t.remove}
              className="active:opacity-70"
              style={{ width: 76, height: 76 }}
            >
              <Image source={{ uri: t.photo.uri }} style={{ width: 76, height: 76, borderRadius: radius.control }} contentFit="cover" />
              <View className="absolute right-[4px] top-[4px] items-center justify-center rounded-full bg-background" style={{ width: 24, height: 24 }}>
                <SymbolView {...symbolProps("xmark")} tintColor={c.foreground} size={12} />
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {error ? <Text className="text-[15px] font-semibold text-destructive">{error}</Text> : null}

      {photos.length > 0 ? (
        <Button disabled={busy !== null} className={busy ? "opacity-60" : ""} onPress={() => void read()}>
          {busy === "reading" ? "Reading the label, a few seconds" : "Score it"}
        </Button>
      ) : null}
      {frontStep || !full ? (
        <Button
          variant={frontStep || photos.length === 0 ? "default" : "tinted"}
          disabled={!ready || busy !== null}
          className={!ready || busy ? "opacity-60" : ""}
          onPress={() => void take()}
        >
          {frontStep ? "Take front photo" : photos.length === 0 ? "Take label photo" : "Add another photo"}
        </Button>
      ) : null}
      {frontStep ? (
        <Button variant="ghost" disabled={busy !== null} onPress={() => setSkipped(true)}>
          Skip the front
        </Button>
      ) : null}
    </View>
  );
}

/**
 * For a barcode Sláinte has no label for, or a product on file that cannot be scored yet: it offers
 * to read the pack, as the web app does, and opens the camera only once the person asks for it.
 * A new barcode starts with the front of the pack; a known product goes straight to the label.
 */
export function LabelPhotos({ barcode, known = false, onSaved }: { barcode: string; known?: boolean; onSaved: (product: Product) => void }) {
  const [open, setOpen] = useState(false);
  if (!camera) return <Panel title="The camera is not available here" body="On your phone you photograph the pack here and Sláinte scores it." />;
  if (open) return <Live barcode={barcode} known={known} onSaved={onSaved} />;
  return known ? (
    <Panel title="Fill the gaps from the pack" body="Take a photo of the back of the pack with the ingredients and nutrition table in frame, and Sláinte will score it.">
      <Button onPress={() => setOpen(true)}>Take label photo</Button>
    </Panel>
  ) : (
    <Panel title="Read it off the pack" body="Take a photo of the front, then one of the back with the ingredients and nutrition table in frame.">
      <Button onPress={() => setOpen(true)}>Take photos</Button>
    </Panel>
  );
}
