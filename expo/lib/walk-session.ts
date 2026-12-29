import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import * as Crypto from "expo-crypto";
import type * as TaskManagerModule from "expo-task-manager";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

import { ApiError, saveWalk, type SaveWalkInput, type SaveWalkOutput } from "./api.gen";
import { KeepAwake, Location } from "./location";
import { acceptPoint, MAX_ACCURACY_M, thin, type WalkReading } from "./walk-rule";

/**
 * The walk being recorded. It lives outside any screen: readings arrive through a background task
 * while the phone is locked or Sláinte is behind another app, every reading is written to the
 * phone as it arrives, and a walk that could not be sent waits here until it can be.
 */
export type WalkSession = {
  /** Made when the walk starts; the account uses it to keep one walk however often it is sent. */
  id: string;
  state: "recording" | "paused" | "finished";
  startedAt: number;
  /** Which stretch is being recorded: a pause ends one and a resume begins the next. */
  seg: number;
  points: WalkReading[];
  /** Milliseconds spent recording in the stretches already ended. */
  movedMs: number;
  /** When the stretch under way began. */
  resumedAt: number;
  /** True when a recording was found stopped, after the phone or Sláinte closed. */
  recovered?: boolean;
};

const TASK = "slainte-walk-location";
const SESSION_KEY = "slainte.walk.session.v1";
const QUEUE_KEY = "slainte.walk.pending.v1";
const AWAKE_TAG = "slainte-walk";

// Null in Quick view and on installs made before background recording was added.
const TaskManager: typeof TaskManagerModule | null =
  Platform.OS !== "web" && requireOptionalNativeModule("ExpoTaskManager") ? require("expo-task-manager") : null;

type Snapshot = {
  loaded: boolean;
  session: WalkSession | null;
  /** Walks finished without signal, waiting to be sent. */
  pending: number;
  /** False when this phone can only record while Sláinte is open on screen. */
  background: boolean;
};

let snapshot: Snapshot = { loaded: false, session: null, pending: 0, background: !!TaskManager };
let queue: SaveWalkInput[] = [];
let loading: Promise<void> | null = null;
let watch: { remove(): void } | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next };
  for (const l of listeners) l();
}

async function persist() {
  try {
    if (snapshot.session) await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(snapshot.session));
    else await AsyncStorage.removeItem(SESSION_KEY);
  } catch {
    // The walk is still in memory; the next reading tries again.
  }
}
async function persistQueue() {
  try {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Kept in memory until the next change.
  }
}

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** Reads what the phone kept, once. A recording found without its location updates running is shown paused. */
export function loadWalkSession(): Promise<void> {
  loading ??= (async () => {
    const [rawSession, rawQueue] = await Promise.all([AsyncStorage.getItem(SESSION_KEY).catch(() => null), AsyncStorage.getItem(QUEUE_KEY).catch(() => null)]);
    let session = parse<WalkSession>(rawSession);
    if (session && (!Array.isArray(session.points) || typeof session.id !== "string")) session = null;
    queue = parse<SaveWalkInput[]>(rawQueue) ?? [];
    if (!Array.isArray(queue)) queue = [];
    if (session?.state === "recording") {
      const running = TaskManager && Location ? await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false) : false;
      if (!running) {
        const last = session.points[session.points.length - 1];
        session = { ...session, state: "paused", movedMs: session.movedMs + Math.max(0, (last?.t ?? session.resumedAt) - session.resumedAt), recovered: true };
      }
    }
    set({ loaded: true, session, pending: queue.length });
    if (session?.recovered) void persist();
  })();
  return loading;
}

type Reading = { coords: { latitude: number; longitude: number; altitude?: number | null; accuracy?: number | null }; timestamp: number };

/** Adds readings to the walk under way. Rough fixes, jitter and jumps are left out. */
async function take(readings: readonly Reading[]) {
  await loadWalkSession();
  const session = snapshot.session;
  if (!session || session.state !== "recording") return;
  const points = session.points.slice();
  for (const r of readings) {
    if ((r.coords.accuracy ?? 0) > MAX_ACCURACY_M) continue;
    // Quick view has no real clock on its readings, so the time there is the moment they arrive.
    const t = Platform.OS === "web" ? Date.now() : Math.round(r.timestamp);
    const alt = r.coords.altitude;
    const p: WalkReading = { lat: r.coords.latitude, lng: r.coords.longitude, t, seg: session.seg, ...(typeof alt === "number" && Number.isFinite(alt) ? { alt: Math.round(alt * 10) / 10 } : {}) };
    const last = points[points.length - 1];
    if (last && (last.seg ?? 0) === session.seg && !acceptPoint(last, p)) continue;
    points.push(p);
  }
  if (points.length === session.points.length) return;
  set({ session: { ...session, points } });
  await persist();
}

// Defined as the app loads, so the phone can hand over readings even after it closed Sláinte.
TaskManager?.defineTask<{ locations?: Reading[] }>(TASK, async ({ data, error }) => {
  if (error || !data?.locations?.length) return;
  await take(data.locations);
});

async function startUpdates() {
  const L = Location;
  if (!L) return;
  if (TaskManager) {
    try {
      await L.startLocationUpdatesAsync(TASK, {
        accuracy: L.Accuracy.High,
        timeInterval: 3000,
        distanceInterval: 5,
        activityType: L.ActivityType.Fitness,
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: "Sláinte is recording your walk",
          notificationBody: "Open Sláinte to pause or finish.",
          notificationColor: "#164b36",
        },
      });
      set({ background: true });
      return;
    } catch {
      // This install cannot record in the background: follow the phone while Sláinte is open instead.
    }
  }
  set({ background: false });
  watch?.remove();
  watch = null;
  try {
    watch = await L.watchPositionAsync({ accuracy: L.Accuracy.High, timeInterval: 3000, distanceInterval: 5 }, (r) => void take([r]));
    KeepAwake?.activateKeepAwakeAsync(AWAKE_TAG).catch(() => {});
  } catch {
    // The screen shows that no readings are arriving.
  }
}

async function stopUpdates() {
  watch?.remove();
  watch = null;
  KeepAwake?.deactivateKeepAwake(AWAKE_TAG).catch(() => {});
  if (TaskManager && Location) {
    try {
      if (await Location.hasStartedLocationUpdatesAsync(TASK)) await Location.stopLocationUpdatesAsync(TASK);
    } catch {
      // Nothing was running.
    }
  }
}

/** Begins a walk where the phone is now. */
export async function startWalk(here: { lat: number; lng: number; alt?: number | undefined } | null) {
  const now = Date.now();
  const session: WalkSession = {
    id: Crypto.randomUUID(),
    state: "recording",
    startedAt: now,
    seg: 0,
    points: here ? [{ lat: here.lat, lng: here.lng, t: now, seg: 0, ...(here.alt === undefined ? {} : { alt: here.alt }) }] : [],
    movedMs: 0,
    resumedAt: now,
  };
  set({ session });
  await persist();
  await startUpdates();
}

export async function pauseWalk() {
  const s = snapshot.session;
  if (!s || s.state !== "recording") return;
  set({ session: { ...s, state: "paused", movedMs: s.movedMs + Math.max(0, Date.now() - s.resumedAt) } });
  await persist();
  await stopUpdates();
}

export async function resumeWalk() {
  const s = snapshot.session;
  if (!s || s.state !== "paused") return;
  const { recovered: _recovered, ...rest } = s;
  set({ session: { ...rest, state: "recording", seg: s.seg + 1, resumedAt: Date.now() } });
  await persist();
  await startUpdates();
}

/** Ends recording. The walk stays here until it is saved or thrown away. */
export async function finishWalk() {
  const s = snapshot.session;
  if (!s || s.state === "finished") return;
  const movedMs = s.state === "recording" ? s.movedMs + Math.max(0, Date.now() - s.resumedAt) : s.movedMs;
  set({ session: { ...s, state: "finished", movedMs } });
  await persist();
  await stopUpdates();
}

export async function discardWalk() {
  set({ session: null });
  await persist();
  await stopUpdates();
}

/** Seconds spent walking so far, pauses left out. */
export function movingSeconds(s: WalkSession, now: number = Date.now()): number {
  return Math.max(0, Math.round((s.movedMs + (s.state === "recording" ? now - s.resumedAt : 0)) / 1000));
}

/** The walk as one list of [lat, lng] per stretch, for the map. */
export function stretchPaths(points: readonly WalkReading[]): number[][][] {
  const out: number[][][] = [];
  let seg: number | undefined;
  for (const p of points) {
    const s = p.seg ?? 0;
    if (!out.length || s !== seg) out.push([]);
    seg = s;
    out[out.length - 1]!.push([p.lat, p.lng]);
  }
  return out;
}

export type SaveResult = { kind: "saved"; walk: SaveWalkOutput } | { kind: "queued" } | { kind: "refused"; message: string };

/**
 * Sends the finished walk to the account. Without signal it is kept on the phone and sent later,
 * never dropped; only a walk the account refuses (too short to keep) stays on screen.
 */
export async function saveFinishedWalk(details: { title?: string | undefined; place?: string | undefined; county?: SaveWalkInput["county"] }): Promise<SaveResult> {
  const s = snapshot.session;
  if (!s || s.state !== "finished") return { kind: "refused", message: "There is no finished walk to save." };
  const payload: SaveWalkInput = {
    points: thin(s.points, 6000),
    clientId: s.id,
    ...(details.title ? { title: details.title } : {}),
    ...(details.place ? { place: details.place } : {}),
    ...(details.county ? { county: details.county } : {}),
  };
  try {
    const walk = await saveWalk(payload);
    set({ session: null });
    await persist();
    return { kind: "saved", walk };
  } catch (e) {
    if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429)
      return { kind: "refused", message: e.status === 400 ? "That walk is too short to keep." : "This walk could not be saved to your account." };
    queue = [...queue, payload];
    await persistQueue();
    set({ session: null, pending: queue.length });
    await persist();
    return { kind: "queued" };
  }
}

let flushing = false;
/** Sends any walks that were finished without signal. Returns how many reached the account. */
export async function sendPendingWalks(): Promise<number> {
  await loadWalkSession();
  if (flushing || !queue.length) return 0;
  flushing = true;
  let sent = 0;
  try {
    for (const payload of [...queue]) {
      try {
        await saveWalk(payload);
        sent++;
      } catch (e) {
        // A walk the account will never take is let go; anything else waits for the next try.
        if (!(e instanceof ApiError && e.status === 400)) break;
      }
      queue = queue.filter((q) => q !== payload);
      await persistQueue();
      set({ pending: queue.length });
    }
  } finally {
    flushing = false;
  }
  return sent;
}

/** Forgets the walk in hand and anything waiting when the person signs out. */
export async function clearWalkSession() {
  queue = [];
  set({ session: null, pending: 0 });
  await Promise.all([persist(), persistQueue(), stopUpdates()]);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => snapshot;

export function useWalkSession(): Snapshot {
  return useSyncExternalStore(subscribe, read, read);
}

void loadWalkSession();
