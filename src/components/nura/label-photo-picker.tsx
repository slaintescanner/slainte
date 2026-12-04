import { useRef, useState } from "react";
import { Camera, Check, ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEFAULT_DESCRIPTION =
  "Take one clear photo with the ingredients and nutrition table in frame. They are usually beside each other on the back or side of the pack. If they are on different parts, you can add a second photo.";

export function LabelPhotoPicker({
  pending,
  onRead,
  description = DEFAULT_DESCRIPTION,
  centered = false,
}: {
  pending: boolean;
  onRead: (photos: File[]) => void;
  description?: string;
  centered?: boolean;
}) {
  const firstInputRef = useRef<HTMLInputElement>(null);
  const secondInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<File[]>([]);

  const choosePhoto = (index: number, file: File | undefined) => {
    if (!file) return;
    setPhotos((current) => {
      const next = [...current];
      next[index] = file;
      return next.slice(0, 2);
    });
  };

  const reset = () => {
    setPhotos([]);
    if (firstInputRef.current) firstInputRef.current.value = "";
    if (secondInputRef.current) secondInputRef.current.value = "";
  };

  return (
    <div className={`space-y-4 ${centered ? "text-center" : ""}`}>
      <p className="text-sm text-muted-foreground">{description}</p>

      <input
        ref={firstInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-label="First label photo"
        onChange={(event) => {
          choosePhoto(0, event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <input
        ref={secondInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-label="Second label photo"
        onChange={(event) => {
          choosePhoto(1, event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {photos.length === 0 ? (
        <Button
          type="button"
          onClick={() => firstInputRef.current?.click()}
          disabled={pending}
          className="h-12 rounded-full px-7 text-base font-bold"
        >
          <Camera className="mr-2 h-4 w-4" aria-hidden />
          Take label photo
        </Button>
      ) : (
        <div className="space-y-4">
          <div
            className={`space-y-1 rounded-xl border border-border bg-background p-4 text-sm ${
              centered ? "text-left" : ""
            }`}
            aria-live="polite"
          >
            <p className="flex items-center gap-2 font-bold text-primary">
              <Check className="h-4 w-4 shrink-0" aria-hidden />
              {photos.length === 1 ? "First photo ready" : "Both photos ready"}
            </p>
            <p className="text-muted-foreground">
              {photos.length === 1
                ? "You can read this one now, or add a second photo if the panels are separate."
                : "Sláinte will read both photos together as one label."}
            </p>
          </div>

          <div className={`flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}>
            <Button
              type="button"
              variant="outline"
              onClick={() => firstInputRef.current?.click()}
              disabled={pending}
              className="h-11 rounded-full px-5 text-sm font-bold"
            >
              Retake first photo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => secondInputRef.current?.click()}
              disabled={pending}
              className="h-11 rounded-full px-5 text-sm font-bold"
            >
              <ImagePlus className="mr-2 h-4 w-4" aria-hidden />
              {photos.length === 1 ? "Add second photo" : "Retake second photo"}
            </Button>
          </div>

          <div className={`flex flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>
            <Button
              type="button"
              onClick={() => onRead(photos)}
              disabled={pending}
              className="h-12 rounded-full px-7 text-base font-bold"
            >
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                  Reading the label
                </>
              ) : photos.length === 1 ? (
                "Read label photo"
              ) : (
                "Read 2 photos"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={reset}
              disabled={pending}
              className="h-11 rounded-full px-5 text-sm font-bold"
            >
              Clear photos
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
