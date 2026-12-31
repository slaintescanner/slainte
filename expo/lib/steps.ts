import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";

import { Pedometer } from "./pedometer";
import { carriedSteps, dayKey, DEFAULT_GOAL, parseGoal, parseTally, startOfDay } from "./steps-rule";

export const GOAL_KEY = "slainte.steps.goal.v1";
export const TALLY_KEY = "slainte.steps.tally.v1";

/** unavailable: no step sensor here. ask: not asked yet. denied: the person said no. counting: reading steps. */
export type StepState = "checking" | "unavailable" | "ask" | "denied" | "counting";

/**
 * Today's steps from the phone's own motion sensor. Nothing leaves the phone.
 * An iPhone reports the whole day; Android only reports steps taken while the app is open, so those are tallied here.
 */
export function useSteps() {
  const [state, setState] = useState<StepState>(Pedometer ? "checking" : "unavailable");
  const [steps, setSteps] = useState<number | null>(null);
  const [goal, setGoalState] = useState<number>(DEFAULT_GOAL);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    AsyncStorage.getItem(GOAL_KEY)
      .then((raw) => alive.current && setGoalState(parseGoal(raw)))
      .catch(() => {});
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    const p = Pedometer;
    if (!p) return;
    let on = true;
    (async () => {
      try {
        if (!(await p.isAvailableAsync())) return on && setState("unavailable");
        const permission = await p.getPermissionsAsync();
        if (!on) return;
        setState(permission.granted ? "counting" : permission.canAskAgain ? "ask" : "denied");
      } catch {
        if (on) setState("unavailable");
      }
    })();
    return () => {
      on = false;
    };
  }, []);

  useEffect(() => {
    const p = Pedometer;
    if (!p || state !== "counting") return;
    let on = true;

    if (Platform.OS === "ios") {
      const read = () => {
        const now = new Date();
        p.getStepCountAsync(startOfDay(now), now)
          .then((r) => on && setSteps(r.steps))
          .catch(() => on && setSteps((s) => s ?? 0));
      };
      read();
      const watch = p.watchStepCount(read);
      const app = AppState.addEventListener("change", (s) => s === "active" && read());
      return () => {
        on = false;
        watch.remove();
        app.remove();
      };
    }

    let watch: { remove(): void } | null = null;
    AsyncStorage.getItem(TALLY_KEY)
      .catch(() => null)
      .then((raw) => {
        if (!on) return;
        const day = dayKey(new Date());
        const before = carriedSteps(parseTally(raw), day);
        setSteps(before);
        watch = p.watchStepCount(({ steps: sinceOpening }) => {
          const today = dayKey(new Date());
          // Past midnight the earlier steps belong to yesterday.
          const total = (today === day ? before : 0) + sinceOpening;
          setSteps(total);
          AsyncStorage.setItem(TALLY_KEY, JSON.stringify({ day: today, steps: total })).catch(() => {});
        });
      });
    return () => {
      on = false;
      watch?.remove();
    };
  }, [state]);

  /** Shows the phone's own permission prompt. */
  const allow = useCallback(async () => {
    if (!Pedometer) return;
    try {
      const permission = await Pedometer.requestPermissionsAsync();
      if (alive.current) setState(permission.granted ? "counting" : "denied");
    } catch {
      if (alive.current) setState("denied");
    }
  }, []);

  const setGoal = useCallback((next: number) => {
    setGoalState(next);
    AsyncStorage.setItem(GOAL_KEY, String(next)).catch(() => {});
  }, []);

  return { state, steps, goal, setGoal, allow };
}
