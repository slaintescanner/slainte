/** The request was still waiting when its time ran out. */
export class TooSlow extends Error {
  constructor() {
    super("The request took too long");
    this.name = "TooSlow";
  }
}

/** Gives up waiting after `ms`, so a weak signal ends in "Try again" and never in an endless wait. */
export function inTime<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TooSlow()), ms);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}
