import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The photo library picker is native: load it only where the phone has it, so an older install still opens.
const picker: typeof import("expo-image-picker") | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;

export const screenshotsAvailable = picker !== null;
export const MAX_SCREENSHOTS = 3;
const MAX_CHARS = 6_000_000;

export interface Screenshot {
  uri: string;
  data: string;
}

/** The picked image as the server takes it, or null when it is missing or too large to send. */
export function screenshotData(asset: { uri: string; base64?: string | null; mimeType?: string | null }): string | null {
  const data = asset.base64
    ? `data:${asset.mimeType && asset.mimeType.startsWith("image/") ? asset.mimeType : "image/jpeg"};base64,${asset.base64}`
    : asset.uri.startsWith("data:image/")
      ? asset.uri
      : null;
  return data && data.length <= MAX_CHARS ? data : null;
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
  const shots: Screenshot[] = [];
  for (const asset of result.assets.slice(0, MAX_SCREENSHOTS)) {
    const data = screenshotData(asset);
    if (data) shots.push({ uri: asset.uri, data });
  }
  return shots.length > 0 ? shots : "unusable";
}
