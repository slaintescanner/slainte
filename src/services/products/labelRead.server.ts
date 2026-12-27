/**
 * Reads photos of a pack label into structured product data, for the web label reader and the
 * phone's label photo step. Only what is printed is returned; nothing is guessed.
 */
import { labelDataSchema, type LabelData } from "./labelData";

const MODEL = "google/gemini-3.7-flash";

const PROMPT = `You read food and supplement pack labels. Return only what is printed on the label.
Rules:
- Copy the ingredient list verbatim, in order, keeping brackets and percentages.
- Allergens: only those the label declares, using plain English names.
- Nutrition values must be the per 100 g or per 100 ml column. If only a per serving column is printed, leave the values out.
- Read every row of the table, including the indented "of which sugars" and "of which saturates" rows, even on a curved tub or a small table.
- Never guess or estimate a value that is not printed. Use null instead.
Reply with JSON only, no prose, in this shape:
{"productName":string|null,"brand":string|null,"ingredientsText":string|null,"allergensContains":string[],"allergensTraces":string[],"servingSize":string|null,"per100g":{"energyKcal":number|null,"fat":number|null,"saturatedFat":number|null,"carbohydrate":number|null,"sugars":number|null,"fibre":number|null,"protein":number|null,"salt":number|null}}`;

function parseJsonBlock(content: string): unknown {
  const trimmed = content.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("Could not read that label. Try a sharper photo.");
  return JSON.parse(trimmed.slice(start, end + 1));
}

export type LabelRead = { ok: true; label: LabelData } | { ok: false; message: string };

/** Sends the photos (data URLs) to the vision model and returns the parsed label. */
export async function readLabelImages(images: string[]): Promise<LabelRead> {
const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return { ok: false, message: "Label reading is not configured yet." };
  
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            ...images.map((url) => ({ type: "image_url", image_url: { url } })),
          ],
        },
      ],
    }),
  });
  
  if (!response.ok) {
    const body = await response.text();
    console.error("[nura] label read failed", response.status, body.slice(0, 400));
    if (response.status === 429) return { ok: false, message: "Too many label reads right now. Try again in a minute." };
    if (response.status === 402 || response.status === 403) {
      return { ok: false, message: "Label reading is unavailable on this app right now." };
    }
    return { ok: false, message: "Could not read that label. Try a sharper photo." };
  }
  
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content ?? "";
  
  try {
    const label = labelDataSchema.parse(parseJsonBlock(content));
    if (!label.ingredientsText && !label.per100g) {
      return { ok: false, message: "No ingredient list or nutrition panel found in that photo." };
    }
    return { ok: true, label };
  } catch (error) {
    console.error("[nura] label parse failed", error);
    return { ok: false, message: "Could not read that label. Try a sharper photo." };
  }
}
