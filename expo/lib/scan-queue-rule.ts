/** A scan made on this phone that the account has not taken yet. */
export interface WaitingScan {
  ownerId: string;
  barcode: string;
  /** When it was scanned, so a late send keeps its place in the history. */
  at: string;
  /** Not in the offline pack: Sláinte looks the barcode up before the scan is kept. */
  lookUp?: boolean;
}

/**
 * Whether a failed save should be tried again. `status` is null when the request never got an answer.
 * A refusal the server will repeat (a bad barcode) is dropped, so one scan cannot block the queue for good.
 */
export function worthRetrying(status: number | null): boolean {
  return status === null || status >= 500 || status === 401 || status === 408 || status === 429;
}

const same = (a: WaitingScan, b: WaitingScan) => a.ownerId === b.ownerId && a.barcode === b.barcode && a.at === b.at;

/** The queue once the finished scans are taken out. Scans that joined meanwhile stay. */
export function afterSend(queue: WaitingScan[], done: WaitingScan[]): WaitingScan[] {
  return queue.filter((w) => !done.some((d) => same(w, d)));
}
