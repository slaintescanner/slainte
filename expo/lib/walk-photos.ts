import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import { fitPhoto, MAX_SEND_CHARS } from "./fit-photo";

// The photo library picker is native: load it only where the phone has it, so an older install still opens.
const picker: typeof import("expo-image-picker") | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;

export const walkPhotosAvailable = picker !== null;
export const MAX_WALK_PHOTOS = 12;

export type PickedPhoto = { uri: string; data: string };

/** A picked photo as a JPEG data URL, or null when it is another kind of picture and has to be converted first. */
export function walkPhotoData(asset: { uri: string; base64?: string | null; mimeType?: string | null }): string | null {
  if (asset.base64) return !asset.mimeType || /^image\/jpe?g$/i.test(asset.mimeType) ? `data:image/jpeg;base64,${asset.base64}` : null;
  return /^data:image\/jpe?g;base64,/i.test(asset.uri) ? asset.uri : null;
}

/** Opens the phone's photos and makes each small enough to send. Null when the person backs out; `skipped` counts photos that cannot be sent. */
export async function pickWalkPhotos(limit: number): Promise<{ photos: PickedPhoto[]; skipped: number } | null> {
  if (!picker || limit <= 0) return null;
  const result = await picker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: true, selectionLimit: limit, base64: true, quality: 0.6 });
  if (result.canceled || result.assets.length === 0) return null;
  const photos: PickedPhoto[] = [];
  for (const asset of result.assets.slice(0, limit)) {
    const data = await fitPhoto({ uri: asset.uri, data: walkPhotoData(asset), width: asset.width, height: asset.height }, MAX_SEND_CHARS);
    if (data) photos.push({ uri: asset.uri, data });
  }
  return { photos, skipped: result.assets.length - photos.length };
}
