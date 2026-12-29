import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The resizer is native: load it only where the phone has it, so an older install still opens.
const resizer: typeof import("expo-image-manipulator") | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoImageManipulator") ? require("expo-image-manipulator") : null;

/** All the pictures in one request together: the server refuses anything over 1 MB, and the rest of the request needs a little. */
export const MAX_SEND_CHARS = 1_000_000;

export interface SendablePhoto {
  uri: string;
  /** The picture as a data URL, as the camera or the photo library gave it. */
  data: string | null;
  width?: number | undefined;
  height?: number | undefined;
}

/** Tried in turn until the picture fits: the sharpest first, so small print stays readable. */
export const STEPS = [
  { edge: 2000, compress: 0.7 },
  { edge: 1800, compress: 0.55 },
  { edge: 1600, compress: 0.45 },
  { edge: 1400, compress: 0.35 },
  { edge: 1100, compress: 0.3 },
] as const;

/** The first encoding that fits, or null when even the smallest does not. */
export async function firstFit(encode: (step: (typeof STEPS)[number]) => Promise<string | null>, maxChars: number): Promise<string | null> {
  for (const step of STEPS) {
    const data = await encode(step);
    if (data && data.length <= maxChars) return data;
  }
  return null;
}

/** The picture small enough to send: untouched when it already is, otherwise a smaller JPEG. Null when it cannot be. */
export async function fitPhoto(photo: SendablePhoto, maxChars: number): Promise<string | null> {
  if (photo.data && photo.data.length <= maxChars) return photo.data;
  const tool = resizer;
  if (!tool) return null;
  try {
    return await firstFit(async ({ edge, compress }) => {
      const context = tool.ImageManipulator.manipulate(photo.uri);
      const { width = 0, height = 0 } = photo;
      // Without a size to go by it is made to fit by width; a picture is never enlarged when its size is known.
      if (!width || !height) context.resize({ width: edge });
      else if (Math.max(width, height) > edge) context.resize(width >= height ? { width: edge } : { height: edge });
      const image = await context.renderAsync();
      const saved = await image.saveAsync({ base64: true, compress, format: tool.SaveFormat.JPEG });
      if (!saved.base64) return null;
      return saved.base64.startsWith("data:") ? saved.base64 : `data:image/jpeg;base64,${saved.base64}`;
    }, maxChars);
  } catch {
    return null;
  }
}

/** Several pictures for one request, sharing its room evenly. Null when any of them cannot be made to fit. */
export async function fitPhotos(photos: readonly SendablePhoto[], maxChars = MAX_SEND_CHARS): Promise<string[] | null> {
  const total = photos.reduce((n, p) => n + (p.data ? p.data.length : Infinity), 0);
  const share = total <= maxChars ? maxChars : Math.floor(maxChars / Math.max(1, photos.length));
  const out: string[] = [];
  for (const photo of photos) {
    const data = await fitPhoto(photo, share);
    if (!data) return null;
    out.push(data);
  }
  return out;
}
