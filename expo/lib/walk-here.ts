import { useCallback, useEffect, useState } from "react";

import { Location } from "./location";
import { MAX_ACCURACY_M } from "./walk-rule";

/** unavailable: this install cannot read location. ask: not asked yet. denied: the person said no. ready: following. */
export type HereState = "checking" | "unavailable" | "ask" | "denied" | "ready";
export type Here = { lat: number; lng: number; alt?: number | undefined; /** Metres the fix may be out by. */ accuracy: number | null };

/** Where the phone is while a screen that shows it is open. `on` false stops reading. */
export function useHere(on: boolean) {
  const [state, setState] = useState<HereState>(Location ? "checking" : "unavailable");
  const [here, setHere] = useState<Here | null>(null);

  useEffect(() => {
    const L = Location;
    if (!L) return;
    let live = true;
    L.getForegroundPermissionsAsync()
      .then((p) => live && setState(p.granted ? "ready" : p.canAskAgain ? "ask" : "denied"))
      .catch(() => live && setState("unavailable"));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const L = Location;
    if (!L || !on || state !== "ready") return;
    let live = true;
    let stop: (() => void) | null = null;
    L.watchPositionAsync({ accuracy: L.Accuracy.High, timeInterval: 2000, distanceInterval: 2 }, (r) => {
      if (!live) return;
      const alt = r.coords.altitude;
      setHere({ lat: r.coords.latitude, lng: r.coords.longitude, accuracy: r.coords.accuracy ?? null, ...(typeof alt === "number" && Number.isFinite(alt) ? { alt } : {}) });
    })
      .then((sub) => {
        if (live) stop = () => sub.remove();
        else sub.remove();
      })
      .catch(() => live && setState("denied"));
    return () => {
      live = false;
      stop?.();
    };
  }, [on, state]);

  const allow = useCallback(async () => {
    const L = Location;
    if (!L) return;
    try {
      const p = await L.requestForegroundPermissionsAsync();
      setState(p.granted ? "ready" : "denied");
    } catch {
      setState("denied");
    }
  }, []);

  /** good: a fix a walk can start from. weak: a fix too rough to trust yet. none: still looking. */
  const gps: "good" | "weak" | "none" = !here ? "none" : (here.accuracy ?? 0) > MAX_ACCURACY_M ? "weak" : "good";
  return { state, here, gps, allow };
}

/** The town, village or townland a place is in, as the phone names it. Null without signal. */
export async function placeName(p: { lat: number; lng: number }): Promise<string | null> {
  const L = Location;
  if (!L) return null;
  try {
    const [found] = await L.reverseGeocodeAsync({ latitude: p.lat, longitude: p.lng });
    const name = found?.city ?? found?.district ?? found?.subregion ?? found?.name ?? null;
    return name ? name.trim().slice(0, 60) || null : null;
  } catch {
    return null;
  }
}
