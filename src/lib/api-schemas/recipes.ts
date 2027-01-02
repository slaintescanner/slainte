import { z } from "zod/v4";

import { RecipeBlock } from "./agent-blocks";

/** A recipe in a member's recipe book, as the phone reads it: the agent's recipe card plus when it was kept. */
export const SavedRecipe = RecipeBlock.omit({ type: true }).extend({ id: z.string(), savedAt: z.string() });

/** A recipe the phone asks to keep. Held to the sizes an agent card can have, so a book cannot be filled with anything else. */
export const RecipeToSave = z.object({
  title: z.string().trim().min(1).max(80),
  minutes: z.number().min(1).max(600),
  servings: z.number().min(1).max(12),
  ingredients: z
    .array(z.object({ name: z.string().trim().min(1).max(80), quantity: z.number().min(0).max(100000).nullable(), unit: z.string().max(12) }))
    .min(1)
    .max(30),
  steps: z.array(z.string().trim().min(1).max(400)).min(1).max(10),
  perServing: z.object({ kcal: z.number().min(0).max(20000), protein: z.number().min(0).max(2000), carbs: z.number().min(0).max(2000), fat: z.number().min(0).max(2000) }),
  source: z.object({ name: z.string().trim().min(1).max(120), url: z.string().max(300).regex(/^https:\/\//) }).nullable(),
});

/**
 * A recipe from Sláinte's own library. `contains`, `check` and `diets` are worked out from the ingredient
 * records; they are plain strings so a build keeps reading the list when a new one is added.
 */
export const LibraryRecipe = RecipeBlock.omit({ type: true, source: true }).extend({
  id: z.string(),
  description: z.string(),
  meals: z.array(z.string()),
  diets: z.array(z.string()),
  /** Allergens the ingredients are, then allergens some packs of them carry. */
  contains: z.array(z.string()),
  check: z.array(z.string()),
  notes: z.array(z.string()),
  irish: z.boolean(),
  /** The day it joined the library, YYYY-MM-DD. */
  added: z.string(),
  photo: z.string().nullable(),
  source: z.object({ name: z.string(), url: z.string() }),
});

/**
 * A recipe kept only as a link to the page an Irish cook or body published it on. Nothing from that
 * page is copied: a figure is here only when the page prints it, and is null when it does not.
 * Themes, diets and rights are plain strings so a build keeps reading the list when one is added.
 */
export const RecipeLink = z.object({
  id: z.string(),
  title: z.string(),
  creator: z.string().nullable(),
  publisher: z.string(),
  url: z.string(),
  collection: z.string(),
  themes: z.array(z.string()),
  serves: z.string().nullable(),
  minutes: z.number().nullable(),
  stated: z.object({ kcal: z.number().nullable(), protein: z.number().nullable(), carbs: z.number().nullable(), fat: z.number().nullable() }).nullable(),
  diets: z.array(z.string()),
  /** "linkOnly" until the author agrees to more. */
  rights: z.string(),
  /** Whether Sláinte may show the whole recipe, add it to a list or give its macros. */
  showFull: z.boolean(),
  addToList: z.boolean(),
  macros: z.boolean(),
  checked: z.string(),
});

export const RecipeLinkCollection = z.object({ id: z.string(), title: z.string(), note: z.string(), draft: z.boolean() });
