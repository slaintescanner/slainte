import { test } from "node:test";
import assert from "node:assert/strict";

import { listReply, tidyReply } from "./assistant.server";
import { asListShop, isPlainPick, plainPick, rankPicks, searchTerms } from "./shopCatalogue.server";
import { detachedProducts } from "./shoppingList.server";
import { dailyTargets, targetsLine } from "./targets";

test("replies never carry em or en dashes, or markdown marks", () => {
  assert.equal(tidyReply("Oats — a good start"), "Oats, a good start");
  assert.equal(tidyReply("Aim for 100–120 g"), "Aim for 100 to 120 g");
  assert.equal(tidyReply("**Bold** pick\n\n\n\n# Title"), "Bold pick\n\nTitle");
});

test("shopping lists can only be saved for SuperValu", () => {
  assert.equal(asListShop("supervalu"), "supervalu");
  assert.equal(asListShop("dunnes"), null);
  assert.equal(asListShop(null), null);
});

test("a product search keeps the telling words and drops filler and symbols", () => {
  assert.deepEqual(searchTerms("Greek yogurt with the honey"), ["greek", "yogurt", "honey"]);
  assert.deepEqual(searchTerms("a b %_"), []);
  assert.deepEqual(searchTerms("tinned chickpeas"), ["chickpeas"]);
});

test("a saved list reply is the list only, with a score only where there is one", () => {
  const reply = listReply(
    "SuperValu",
    [
      { name: "Irish Chicken Fillets", brand: "Manor Farm", score: 88 },
      { name: "SuperValu Chickpeas in Water", brand: "SuperValu", score: 92 },
      { name: "Cherry tomatoes", brand: null, score: null },
    ],
    true,
  );
  assert.equal(reply, "SuperValu list (3 items):\n- Manor Farm Irish Chicken Fillets (Score 88)\n- SuperValu Chickpeas in Water (Score 92)\n- Cherry tomatoes");
  assert.equal(listReply("SuperValu", [{ name: "Milk", brand: null, score: null }], false), "Added to your SuperValu list (1 item):\n- Milk");
});

test("an item with no saved product stays on the list as a name to look for in the shop", () => {
  const pick = plainPick("supervalu", "  wholemeal   wraps ");
  assert.equal(pick?.name, "Wholemeal wraps");
  assert.equal(pick?.score, null);
  assert.equal(pick?.url, "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=wholemeal%20wraps");
  assert.equal(isPlainPick(pick?.url ?? ""), true);
  assert.equal(isPlainPick("https://shop.supervalu.ie/sm/delivery/rsid/5550/product/kerrygold-butter-id-1019632000"), false);
  assert.equal(plainPick("supervalu", " "), null);
  const sized = plainPick("supervalu", "salad leaves, 250 g");
  assert.equal(sized?.name, "Salad leaves, 250 g");
  assert.equal(sized?.url, "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=salad%20leaves");
});

test("unscored products are kept, after the scored ones", () => {
  const p = (name: string, score: number | null) => ({ name, brand: null, score, kind: "food", imageUrl: null, url: name });
  assert.deepEqual(rankPicks([p("a", null), p("b", 60), p("c", 90)], 8).map((x) => x.name), ["c", "b", "a"]);
});

test("daily targets come from the person's own figures", () => {
  const man = { sex: "male", age: 30, heightCm: 180, weightKg: 80, activity: "moderate" } as const;
  assert.deepEqual(dailyTargets({ ...man, goal: "maintain" }), { ok: true, maintenance: 2750, calories: 2750, proteinMin: 96, proteinMax: 128, floored: false });
  assert.deepEqual(dailyTargets({ ...man, goal: "lose" }), { ok: true, maintenance: 2750, calories: 2250, proteinMin: 128, proteinMax: 176, floored: false });
  assert.deepEqual(dailyTargets({ ...man, goal: "gain" }), { ok: true, maintenance: 2750, calories: 3050, proteinMin: 128, proteinMax: 160, floored: false });
});

test("a weight loss target never goes under the floor, and under 18s get no numbers", () => {
  const woman = { sex: "female", age: 45, heightCm: 165, weightKg: 60, activity: "sedentary", goal: "lose" } as const;
  const t = dailyTargets(woman);
  assert.equal(t.ok && t.calories, 1200);
  const small = dailyTargets({ ...woman, age: 60, heightCm: 155, weightKg: 50 });
  assert.equal(small.ok && small.calories, 1200);
  assert.equal(small.ok && small.floored, true);
  assert.match(targetsLine({ ...woman, age: 60, heightCm: 155, weightKg: 50 }), /lowest Sláinte suggests/);
  assert.deepEqual(dailyTargets({ ...woman, age: 16 }), { ok: false, reason: "minor" });
  assert.match(targetsLine({ ...woman, age: 16 }), /under 18/);
  assert.deepEqual(dailyTargets({ ...woman, weightKg: 400 }), { ok: false, reason: "range" });
});

test("a deleted person's lists keep only shop products and the month", () => {
  const row = { shop: "supervalu", brand: "Glenisk", score: 91, created_at: "2026-12-22T09:12:51Z" };
  const kept = detachedProducts([
    { ...row, name: "Natural Yogurt", url: "https://shop.supervalu.ie/product/yogurt-id-1019632000" },
    { ...row, brand: null, score: null, name: "Cake for Mary", url: "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=cake" },
  ]);
  assert.deepEqual(kept, [
    { shop: "supervalu", name: "Natural Yogurt", brand: "Glenisk", score: 91, url: "https://shop.supervalu.ie/product/yogurt-id-1019632000", month: "2026-12-01" },
  ]);
});
