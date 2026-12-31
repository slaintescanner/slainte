/**
 * Stores a photographed pack front so it becomes the product image. The bucket
 * is private (public buckets are blocked in this workspace), so a long-lived
 * signed URL is saved as image_url.
 */
const BUCKET = "pack-photos";
const TEN_YEARS_S = 60 * 60 * 24 * 365 * 10;

const MAX_PHOTO_CHARS = 8_000_000;

export async function storePackPhoto(barcode: string, dataUrl: string): Promise<string | undefined> {
  try {
    // About 6 MB of photo: far more than a phone's compressed pack shot, and nothing bigger is kept.
    if (dataUrl.length > MAX_PHOTO_CHARS) return undefined;
    const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(dataUrl);
    if (!match) return undefined;
    const contentType = match[1]!;
    const bytes = Uint8Array.from(atob(match[2]!), (c) => c.charCodeAt(0));
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `${barcode}/front-${Date.now()}.${contentType.split("/")[1]}`;
    const upload = await supabaseAdmin.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true });
    if (upload.error) {
      console.error("[slainte] pack photo upload failed", upload.error);
      return undefined;
    }
    const signed = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, TEN_YEARS_S);
    return signed.data?.signedUrl ?? undefined;
  } catch (error) {
    console.error("[slainte] pack photo store failed", error);
    return undefined;
  }
}
