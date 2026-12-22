import { z } from "zod/v4";

export const TargetSex = z.enum(["female", "male"]);
export const TargetActivity = z.enum(["sedentary", "light", "moderate", "very"]);
export const TargetGoal = z.enum(["lose", "maintain", "gain"]);

/** What a member typed into the calorie and macro calculator. */
export const TargetDetails = z.object({
  sex: TargetSex,
  age: z.number().int().min(18).max(100),
  heightCm: z.number().min(120).max(230),
  weightKg: z.number().min(30).max(250),
  activity: TargetActivity,
  goal: TargetGoal,
  meals: z.number().int().min(3).max(5),
});

export const DailyTargets = z.object({ calories: z.number(), proteinG: z.number(), carbsG: z.number(), fatG: z.number() });
