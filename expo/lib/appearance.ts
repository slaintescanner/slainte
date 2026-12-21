import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { useSyncExternalStore } from "react";

/** How the app looks: the site's light look, the dark one, or whatever the phone is set to. */
export type Appearance = "light" | "dark" | "system";

export const appearances: { value: Appearance; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Phone" },
];

const KEY = "slainte.appearance.v1";
// Until someone chooses, the app looks like the website.
const DEFAULT: Appearance = "light";

let state: { appearance: Appearance; loaded: boolean } = { appearance: DEFAULT, loaded: false };
const listeners = new Set<() => void>();

function publish(next: typeof state) {
  state = next;
  for (const l of listeners) l();
}

export function parseAppearance(raw: string | null): Appearance {
  return raw === "light" || raw === "dark" || raw === "system" ? raw : DEFAULT;
}

colorScheme.set(DEFAULT);
void AsyncStorage.getItem(KEY)
  .then((raw) => {
    const saved = parseAppearance(raw);
    colorScheme.set(saved);
    publish({ appearance: saved, loaded: true });
  })
  .catch(() => publish({ appearance: DEFAULT, loaded: true }));

/** Applies at once on every screen and is remembered on this phone. */
export function setAppearance(appearance: Appearance) {
  colorScheme.set(appearance);
  publish({ appearance, loaded: true });
  AsyncStorage.setItem(KEY, appearance).catch(() => {});
}

export function useAppearance() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
