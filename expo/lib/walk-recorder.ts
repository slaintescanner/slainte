import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

import { KeepAwake, Location } from "./location";
import { acceptPoint, MAX_ACCURACY_M, type WalkPoint } from "./walk-rule";

/** unavailable: this install cannot read location. ask: not asked yet. denied: the person said no. ready: following. recording: a walk is under way. */
export type RecorderState = "checking" | "unavailable" | "ask" | "denied" | "ready" | "recording";

const AWAKE_TAG = "slainte-walk";

/**
 * Follows the phone while the walk screen is open and keeps the track of a walk under way.
 * Location is read only while Sláinte is open on this screen, never in the background.
 */
export function useWalkRecorder() {
  const [state, setState] = useState<RecorderState>(Location ? "checking" : "unavailable");
  const [me, setMe] = useState<WalkPoint | null>(null);
  const [track, setTrack] = useState<WalkPoint[]>([]);
  const points = useRef<WalkPoint[]>([]);
  const recording = useRef(false);
  const here = useRef<WalkPoint | null>(null);

  useEffect(() => {
    const L = Location;
    if (!L) return;
    let on = true;
    L.getForegroundPermissionsAsync()
      .then((p) => on && setState(p.granted ? "ready" : p.canAskAgain ? "ask" : "denied"))
      .catch(() => on && setState("unavailable"));
    return () => {
      on = false;
    };
  }, []);

  const watching = state === "ready" || state === "recording";
  useEffect(() => {
    const L = Location;
    if (!L || !watching) return;
    let on = true;
    let stop: (() => void) | null = null;
    L.watchPositionAsync({ accuracy: L.Accuracy.High, timeInterval: 2000, distanceInterval: 2 }, (reading) => {
      if (!on) return;
      // Quick view has no real clock on its readings, so the time there is the moment they arrive.
      const t = Platform.OS === "web" ? Date.now() : Math.round(reading.timestamp);
      const p: WalkPoint = { lat: reading.coords.latitude, lng: reading.coords.longitude, t };
      here.current = p;
      setMe(p);
      const rough = (reading.coords.accuracy ?? 0) > MAX_ACCURACY_M;
      if (!recording.current || rough) return;
      if (!acceptPoint(points.current[points.current.length - 1] ?? null, p)) return;
      points.current = [...points.current, p];
      setTrack(points.current);
    })
      .then((sub) => {
        if (on) stop = () => sub.remove();
        else sub.remove();
      })
      .catch(() => on && setState("denied"));
    return () => {
      on = false;
      stop?.();
    };
  }, [watching]);

  useEffect(
    () => () => {
      if (recording.current) KeepAwake?.deactivateKeepAwake(AWAKE_TAG).catch(() => {});
    },
    [],
  );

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

  const start = useCallback(() => {
    recording.current = true;
    // The walk begins where the phone is now, not at the first reading after it moves.
    points.current = here.current ? [{ ...here.current, t: Date.now() }] : [];
    setTrack(points.current);
    setState("recording");
    KeepAwake?.activateKeepAwakeAsync(AWAKE_TAG).catch(() => {});
  }, []);

  /** Ends the walk and hands back its track. */
  const finish = useCallback(() => {
    recording.current = false;
    setState("ready");
    KeepAwake?.deactivateKeepAwake(AWAKE_TAG).catch(() => {});
    return points.current;
  }, []);

  return { state, me, track, allow, start, finish };
}
