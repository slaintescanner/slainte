import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { mergeStepDays, parseStepDays, recentDays } from "./calendar-rule";
import { Pedometer } from "./pedometer";
import { GOAL_KEY, TALLY_KEY } from "./steps";
import { DEFAULT_GOAL, parseGoal, parseTally } from "./steps-rule";

const DAYS_KEY = "slainte.steps.days.v1";
// An iPhone keeps about a week of step history.
const WEEK = 7;

/**
 * Steps per day for the training calendar, from the same sensor as the step counter. Nothing
 * leaves the phone: each day read is kept on the device, so days older than the phone's own week
 * of history stay on the calendar. Never asks for permission; that is the step counter's job.
 * `on` is false when the step counter has not been allowed yet.
 */
export function useStepDays() {
  const [days, setDays] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState<number>(DEFAULT_GOAL);
  const [on, setOn] = useState<boolean | null>(Pedometer ? null : false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = parseStepDays(await AsyncStorage.getItem(DAYS_KEY).catch(() => null));
      const savedGoal = parseGoal(await AsyncStorage.getItem(GOAL_KEY).catch(() => null));
      if (!alive) return;
      setDays(saved);
      setGoal(savedGoal);
      const p = Pedometer;
      if (!p) return;
      const read: Record<string, number> = {};
      try {
        if (!(await p.isAvailableAsync()) || !(await p.getPermissionsAsync()).granted) return alive && setOn(false);
        if (alive) setOn(true);
        if (Platform.OS === "ios") {
          await Promise.all(
            recentDays(new Date(), WEEK).map(async ({ key, from, to }) => {
              const r = await p.getStepCountAsync(from, to).catch(() => null);
              if (r) read[key] = r.steps;
            }),
          );
        } else {
          // Android only counts while the step counter is open; its tally for today is what there is.
          const tally = parseTally(await AsyncStorage.getItem(TALLY_KEY).catch(() => null));
          if (tally) read[tally.day] = tally.steps;
        }
      } catch {
        if (alive) setOn(false);
        return;
      }
      const next = mergeStepDays(saved, read);
      if (alive) setDays(next);
      AsyncStorage.setItem(DAYS_KEY, JSON.stringify(next)).catch(() => {});
    })();
    return () => {
      alive = false;
    };
  }, []);

  return { days, goal, on };
}
