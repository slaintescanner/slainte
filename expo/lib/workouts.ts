/** The loaded workouts the training calendar offers, carried over from the owner's Workout Calendar. */

export type WorkoutKind = "upper" | "lower" | "conditioning" | "rest";
export type Exercise = { name: string; sets: number; reps: string; rest?: string; notes?: string };
/** `tiny` is the label that fits a calendar cell. */
export type Workout = { id: string; name: string; tiny: string; kind: WorkoutKind; exercises: Exercise[] };

export const WORKOUTS: Workout[] = [
  {
    id: "upper-1",
    name: "Upper Day 1",
    tiny: "Up 1",
    kind: "upper",
    exercises: [
      { name: "Dumbbell Seated Lateral Raise", sets: 3, reps: "10-15", rest: "01:00" },
      { name: "Barbell Bench Press Incline", sets: 2, reps: "7-9 / 10-12", rest: "03:00" },
      { name: "Dumbbell Chest Press Flat", sets: 2, reps: "8-10", rest: "03:00", notes: "Intensity REST PAUSE | 1 warm up set" },
      { name: "Pull Up", sets: 3, reps: "6-8 / 8-10 / 10-12", notes: "1 warm up set" },
      { name: "Dumbbell Bent Over Row", sets: 3, reps: "10-12", rest: "02:00", notes: "Intensity REST PAUSE | 1 warm up set" },
      { name: "Dumbbell Incline Fly", sets: 2, reps: "8-12", rest: "02:00", notes: "1 second pause in the stretch" },
      { name: "Dumbbell Incline Triceps Extension", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity DROP SET" },
      { name: "Barbell Bicep Curl Normal Grip", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity REST PAUSE" },
    ],
  },
  {
    id: "upper-2",
    name: "Upper Day 2",
    tiny: "Up 2",
    kind: "upper",
    exercises: [
      { name: "Dumbbell Lateral Raise", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity REST PAUSE | 1 warm up set" },
      { name: "Barbell Bench Press", sets: 2, reps: "7-9 / 10-12", rest: "03:00", notes: "2-3 warm up sets" },
      { name: "Dumbbell Seated Shoulder Press", sets: 2, reps: "7-9 / 10-12", rest: "03:00", notes: "2 warm up sets" },
      { name: "Neutral Grip Pullup", sets: 3, reps: "6-8 / 8-10 / 10-12", rest: "01:00" },
      { name: "Barbell Bent-over Row", sets: 2, reps: "7-9 / 10-12", rest: "03:00", notes: "2 warm up sets" },
      { name: "Chest Supported Upper Back Dumbbell Row", sets: 2, reps: "10-12", notes: "Intensity REST PAUSE" },
      { name: "Alternate Bicep Curl Standing Dumbbells", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity DROP SET" },
      { name: "Dumbbell Lying Triceps Extension", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity DROP SET" },
    ],
  },
  {
    id: "lower-1",
    name: "Lower Day 1 (Quad)",
    tiny: "Quad",
    kind: "lower",
    exercises: [
      { name: "Dumbbell Standing Calf Raise", sets: 3, reps: "10-15", rest: "01:00", notes: "Elevate toes" },
      { name: "Dumbbell Lying Hamstrings Curl", sets: 3, reps: "10-15", rest: "02:00", notes: "Intensity REST PAUSE" },
      { name: "Barbell Squat", sets: 3, reps: "6-9 / 8-10 / 10-12", rest: "03:00", notes: "3 warm up sets" },
      { name: "Weighted Sissy Squat", sets: 2, reps: "12-15", rest: "02:00", notes: "1 warm up set | 1 second pause in the stretch" },
      { name: "Barbell Romanian Deadlift", sets: 2, reps: "7-10", rest: "02:00", notes: "2-3 warm up sets" },
      { name: "Dumbbell Walking Lunges", sets: 1, reps: "10-12", notes: "10-12 reps per leg, drop to bodyweight and go to failure" },
      { name: "Abdominal Crunches With Hold", sets: 2, reps: "10-15", rest: "01:00" },
    ],
  },
  {
    id: "lower-2",
    name: "Lower Day 2 (Ham)",
    tiny: "Ham",
    kind: "lower",
    exercises: [
      { name: "Hanging Straight Leg Raise", sets: 3, reps: "10-15", rest: "01:00" },
      { name: "Dumbbell Lying Hamstrings Curl", sets: 3, reps: "10-15", rest: "01:30", notes: "Intensity REST PAUSE" },
      { name: "Barbell Romanian Deadlift", sets: 2, reps: "6-8 / 10-12", rest: "03:00" },
      { name: "Barbell Hip Thrusts", sets: 2, reps: "6-9 / 10-12", rest: "02:00" },
      { name: "Dumbbell Bulgarian Split Squat", sets: 2, reps: "10-15", notes: "Drop set last set" },
      { name: "Weighted Sissy Squat", sets: 2, reps: "10-15", rest: "02:00", notes: "Intensity DC STRETCH | 2 second pause in the stretch" },
      { name: "Standing Calf Raise", sets: 3, reps: "10-15", rest: "01:00", notes: "Intensity REST PAUSE | 2 second pause in the stretch | 1 warm up" },
    ],
  },
  { id: "rest", name: "Rest Day", tiny: "Rest", kind: "rest", exercises: [] },
  { id: "assault-bike", name: "Assault Bike", tiny: "Bike", kind: "conditioning", exercises: [] },
  { id: "hiit", name: "HIIT", tiny: "HIIT", kind: "conditioning", exercises: [] },
  { id: "stretch", name: "Stretch", tiny: "Stretch", kind: "conditioning", exercises: [] },
  { id: "run", name: "Run", tiny: "Run", kind: "conditioning", exercises: [] },
  { id: "run-5k", name: "5k Steps", tiny: "5k", kind: "conditioning", exercises: [] },
  { id: "steps-10k", name: "10k Steps", tiny: "10k", kind: "conditioning", exercises: [] },
  { id: "cycle", name: "Cycling", tiny: "Cycle", kind: "conditioning", exercises: [] },
  { id: "walk", name: "Walk", tiny: "Walk", kind: "conditioning", exercises: [] },
  { id: "sport", name: "Sport", tiny: "Sport", kind: "conditioning", exercises: [] },
];

/** A workout saved by a newer build still shows, by its id, on a build that does not know it. */
export function workoutFor(id: string): Workout {
  return WORKOUTS.find((w) => w.id === id) ?? { id, name: id, tiny: id.slice(0, 7), kind: "conditioning", exercises: [] };
}
