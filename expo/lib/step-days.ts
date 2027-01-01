import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { mergeStepDays, parseStepDays, recentDays, weekOfSteps } from "./calendar-rule";
import { Pedometer } from "./pedometer";
import { GOAL_KEY, TALLY_KEY } from "./steps";
import { DEFAULT_GOAL, parseGoal, parseTally } from "./steps-rule";

const DAYS_KEY = "slainte.steps.days.v1";
// An iPhone keeps about a week of step history.
const WEEK = 7;

/** The steps this phone holds per day, read without ever asking for permission. `on` is false when the step counter is not allowed. */
export async function readStepDays(): Promise<{ days: Record<string, number>; goal: number; on: boolean; saved: Record<string, number> }> {
  const saved = parseStepDays(await AsyncStorage.getItem(DAYS_KEY).catch(() => null));
  const goal = parseGoal(await AsyncStorage.getItem(GOAL_KEY).catch(() => null));
  const p = Pedometer;
  if (!p) return { days: saved, goal, on: false, saved };
  const read: Record<string, number> = {};
  try {
    if (!(await p.isAvailableAsync()) || !(await p.getPermissionsAsync()).granted) return { days: saved, goal, on: false, saved };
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
    return { days: saved, goal, on: false, saved };
  }
  const days = mergeStepDays(saved, read);
  AsyncStorage.setItem(DAYS_KEY, JSON.stringify(days)).catch(() => {});
  return { days, goal, on: true, saved };
}

/**
 * The last week of steps for the agent, sent with a message only after the person allowed AI
 * answers and only when the step counter is on. Undefined when there is nothing to send, and it
 * never holds a message up for long.
 */
export async function stepsForAgent(): Promise<{ goal: number; days: { day: string; steps: number }[] } | undefined> {
  const wait = new Promise<undefined>((done) => setTimeout(() => done(undefined), 1500));
  const read = readStepDays()
    .then((r) => (r.on ? weekOfSteps(r.days, r.goal, new Date()) : undefined))
    .catch(() => undefined);
  return Promise.race([read, wait]);
}

/**
 * Steps per day for the training calendar, from the same sensor as the step counter. Each day read
 * is kept on the device, so days older than the phone's own week of history stay on the calendar.
 * Never asks for permission; that is the step counter's job.
 * `on` is false when the step counter has not been allowed yet.
 */
export function useStepDays() {
  const [days, setDays] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState<number>(DEFAULT_GOAL);
  const [on, setOn] = useState<boolean | null>(Pedometer ? null : false);

  useEffect(() => {
    let alive = true;
    readStepDays().then((r) => {
      if (!alive) return;
      setDays(r.days);
      setGoal(r.goal);
      setOn(r.on);
    });
    return () => {
      alive = false;
    };
  }, []);

  return { days, goal, on };
}
