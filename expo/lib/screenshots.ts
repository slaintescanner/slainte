import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import { fitPhotos } from "./fit-photo";

// The photo library picker is native: load it only where the phone has it, so an older install still opens.
const picker: typeof import("expo-image-picker") | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;

export const screenshotsAvailable = picker !== null;
export const MAX_SCREENSHOTS = 3;

export interface Screenshot {
  uri: string;
  data: string;
}

/** The picked image as the server takes it, or null when it is missing. */
export function screenshotData(asset: { uri: string; base64?: string | null; mimeType?: string | null }): string | null {
  return asset.base64
    ? `data:${asset.mimeType && asset.mimeType.startsWith("image/") ? asset.mimeType : "image/jpeg"};base64,${asset.base64}`
    : asset.uri.startsWith("data:image/")
      ? asset.uri
      : null;
}

/**
 * Opens the phone's photos for up to three screenshots. Null when the person backs out; "unusable"
 * when none of what they picked can be sent.
 */
export async function pickScreenshots(): Promise<Screenshot[] | "unusable" | null> {
  if (!picker) return null;
  const result = await picker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    selectionLimit: MAX_SCREENSHOTS,
    base64: true,
    quality: 0.6,
  });
  if (result.canceled || result.assets.length === 0) return null;
  const picked = result.assets.slice(0, MAX_SCREENSHOTS);
  // They travel in one request, so they are made to fit it together.
  const fitted = await fitPhotos(picked.map((a) => ({ uri: a.uri, data: screenshotData(a), width: a.width, height: a.height })));
  return fitted ? picked.map((a, i) => ({ uri: a.uri, data: fitted[i]! })) : "unusable";
}
