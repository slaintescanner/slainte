import { useState } from "react";
import { AppleMark } from "@/components/nura/logo";

/**
 * Shows the real product photo from the open databases. When a record has no
 * photo, or the photo fails to load, we say so plainly rather than showing a
 * picture of something else.
 */
export function ProductImage({
  src,
  alt,
  className = "",
  showLabel = false,
}: {
  src?: string | undefined;
  alt: string;
  className?: string;
  showLabel?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const usable = src && !failed;

  if (usable) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`bg-card object-contain ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 bg-secondary ${className}`}
      role="img"
      aria-label={`No photo on file for ${alt}`}
    >
      <AppleMark className="h-6 w-auto opacity-40" />
      {showLabel && (
        <span className="px-2 text-center text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          No photo on file
        </span>
      )}
    </div>
  );
}
