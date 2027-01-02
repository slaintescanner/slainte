import { useCallback, useSyncExternalStore } from "react";

import { listRecipeLibrary, type ListRecipeLibraryOutput } from "./api.gen";

type State = { library: ListRecipeLibraryOutput | null; failed: boolean };

// Read once while the app is open, then searched and filtered on the phone. Cleared with the account.
let state: State = { library: null, failed: false };
let pending = false;
let generation = 0;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  for (const l of listeners) l();
}

export function clearRecipeLibrary() {
  generation++;
  pending = false;
  set({ library: null, failed: false });
}

export function refreshRecipeLibrary() {
  if (pending) return;
  const started = generation;
  pending = true;
  listRecipeLibrary()
    .then((library) => {
      if (started === generation) set({ library, failed: false });
    })
    .catch(() => {
      if (started === generation) set({ ...state, failed: true });
    })
    .finally(() => {
      if (started === generation) pending = false;
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Sláinte's own recipes, or null until they have been read. */
export function useRecipeLibrary() {
  const { library, failed } = useSyncExternalStore(subscribe, () => state, () => state);
  const refresh = useCallback(() => refreshRecipeLibrary(), []);
  return { library, failed, refresh };
}
