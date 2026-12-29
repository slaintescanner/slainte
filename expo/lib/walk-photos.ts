import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The photo library picker is native: load it only where the phone has it, so an older install still opens.
const picker: typeof import("expo-image-picker") | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;

export const walkPhotosAvailable = picker !== null;
export const MAX_WALK_PHOTOS = 12;
const MAX_CHARS = 6_000_000;

export type PickedPhoto = { uri: string; data: string };

/** A picked photo as the account takes it, or null when it is not a JPEG picture or is too large to send. */
export function walkPhotoData(asset: { uri: string; base64?: string | null; mimeType?: string | null }): string | null {
  const data = asset.base64
    ? !asset.mimeType || /^image\/jpe?g$/i.test(asset.mimeType)
      ? `data:image/jpeg;base64,${asset.base64}`
      : null
    : /^data:image\/jpe?g;base64,/i.test(asset.uri)
      ? asset.uri
      : null;
  return data && data.length <= MAX_CHARS ? data : null;
}

/** Opens the phone's photos. Null when the person backs out; `skipped` counts photos that cannot be sent. */
export async function pickWalkPhotos(limit: number): Promise<{ photos: PickedPhoto[]; skipped: number } | null> {
  if (!picker || limit <= 0) return null;
  const result = await picker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: true, selectionLimit: limit, base64: true, quality: 0.6 });
  if (result.canceled || result.assets.length === 0) return null;
  const photos: PickedPhoto[] = [];
  for (const asset of result.assets.slice(0, limit)) {
    const data = walkPhotoData(asset);
    if (data) photos.push({ uri: asset.uri, data });
  }
  return { photos, skipped: result.assets.length - photos.length };
}
