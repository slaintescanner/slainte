/** Defer a single paid photo read until page-text work has finished. Each page owns one gate. */
export function createShopPhotoFallback<T>(canRead: () => boolean, read: (value: T) => void) {
  let attempted = false;
  let pending: { value: T } | null = null;
  const flush = () => {
    if (attempted || !pending || !canRead()) return;
    const { value } = pending;
    pending = null;
    attempted = true;
    read(value);
  };
  return {
    request(value: T) {
      if (attempted) return;
      pending = { value };
      flush();
    },
    flush,
  };
}