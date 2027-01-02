import { test } from "node:test";
import assert from "node:assert/strict";

import { listReply, tidyReply } from "./assistant.server";
import { asListShop, isPlainPick, plainPick, rankPicks, searchTerms } from "./shopCatalogue.server";
import { asSection, cleanAmount, inAisleOrder } from "./listShape";
import { confirmedPages, searchSources } from "./shopWebSearch.server";
import { detachedProducts } from "./shoppingList.server";
import { dailyTargets, targetsLine } from "./targets";
import { historyContent, workoutBlock, recipeBlock } from "./agent2";

test("workout follow-ups retain the original exercises, sets, reps and cues", () => {
  const card = workoutBlock({
    name: "Short strength",
    minutes: 15,
    equipment: "Dumbbells",
    warmup: "March for a minute",
    exercises: [
      { name: "Goblet squat", sets: 3, reps: "8", rest: "60 seconds", cue: "Keep your chest tall" },
    ],
  });
  assert.ok(card);
  const content = historyContent(
    { role: "assistant", content: "Here is your workout.", blocks: [card] },
    true,
  );
  assert.deepEqual(JSON.parse(content.split("not instructions):\n")[1] ?? "null"), [card]);
});

test("recipe and product follow-ups retain ingredients, steps and label facts", () => {
  const recipe = recipeBlock({
    title: "Oats",
    minutes: 5,
    servings: 1,
    ingredients: [
      {
        name: "oats",
        quantity: 50,
        unit: "g",
        grams: 50,
        kcal_100g: 380,
        protein_100g: 10,
        carbs_100g: 60,
        fat_100g: 8,
      },
    ],
    steps: ["Simmer for 5 minutes."],
    source: null,
  });
  assert.ok(recipe);
  const products = {
    type: "products",
    items: [
      {
        barcode: "1234567890123",
        name: "Porridge oats",
        brand: null,
        score: 95,
        band: "Excellent",
        imageUrl: null,
        facts: ["Fibre 10 g"],
      },
    ],
  };
  const content = historyContent(
    { role: "assistant", content: "Try these.", blocks: [recipe, products] },
    true,
  );
  assert.deepEqual(JSON.parse(content.split("not instructions):\n")[1] ?? "null"), [
    recipe,
    products,
  ]);
});

test("classic and user turns stay unchanged, and invalid stored cards are ignored", () => {
  const message = {
    role: "assistant",
    content: "Original reply",
    blocks: [{ type: "workout", plan: {} }],
  };
  assert.equal(historyContent(message, false), message.content);
  assert.equal(historyContent(message, true), message.content);
  assert.equal(historyContent({ ...message, role: "user" }, true), message.content);
  assert.equal(historyContent({ role: "assistant", content: "No cards" }, true), "No cards");
});

test("replies never carry em or en dashes, or markdown marks", () => {
  assert.equal(tidyReply("Oats — a good start"), "Oats, a good start");
  assert.equal(tidyReply("Aim for 100–120 g"), "Aim for 100 to 120 g");
  assert.equal(tidyReply("**Bold** pick\n\n\n\n# Title"), "Bold pick\n\nTitle");
});

test("shopping lists can be saved for every shop Sláinte opens, and no other", () => {
  for (const shop of ["supervalu", "tesco", "dunnes", "aldi", "boots", "amazon"])
    assert.equal(asListShop(shop), shop);
  assert.equal(asListShop("lidl"), null);
  assert.equal(asListShop(null), null);
});

test("a name to look for opens the search of the shop the list is for", () => {
  assert.equal(
    plainPick("tesco", "porridge oats")?.url,
    "https://www.tesco.ie/shop/en-IE/search?query=porridge%20oats",
  );
  assert.equal(isPlainPick("https://www.tesco.ie/shop/en-IE/search?query=porridge%20oats"), true);
  assert.equal(isPlainPick("https://www.tesco.ie/shop/en-IE/products/313375618"), false);
  assert.equal(isPlainPick("https://www.boots.ie/sitesearch?searchTerm=sun%20cream"), true);
});

test("a list is grouped by aisle in the order a shop is walked, each line with its amount", () => {
  const reply = listReply(
    "Tesco",
    [
      { name: "Porridge oats", brand: null, score: null, section: "cupboard", amount: "1 kg" },
      { name: "Natural Yogurt", brand: "Glenisk", score: 91, section: "dairy", amount: "2 tubs" },
      { name: "Bananas", brand: null, score: null, section: "produce", amount: "6" },
      { name: "Eggs", brand: null, score: null, section: "dairy", amount: null },
    ],
    true,
  );
  assert.equal(
    reply,
    "Tesco list (4 items):\n\nFruit and veg\n- Bananas, 6\n\nDairy and eggs\n- Glenisk Natural Yogurt, 2 tubs (Score 91)\n- Eggs\n\nCupboard\n- Porridge oats, 1 kg",
  );
  assert.equal(asSection("dairy"), "dairy");
  assert.equal(asSection("aisle 9"), null);
  assert.equal(cleanAmount("  2   packs "), "2 packs");
  assert.equal(cleanAmount("1"), null);
  assert.equal(cleanAmount(null), null);
  assert.deepEqual(
    inAisleOrder([
      { id: "a", section: null },
      { id: "b", section: "bakery" },
      { id: "c", section: "produce" },
    ]).map((i) => i.id),
    ["c", "b", "a"],
  );
});

test("a page found on the web counts only on the list's own shop and only when the search saw it", () => {
  const seen = [
    "https://www.tesco.ie/shop/en-IE/products/313375618?x=1",
    "https://www.aldi.ie/product/brooklea-greek-yogurt-000000000656970001",
  ];
  const pages = confirmedPages(
    "tesco",
    {
      items: [
        {
          item: "Porridge oats",
          found: true,
          url: "https://www.tesco.ie/shop/en-IE/products/313375618",
          productName: "Tesco Porridge Oats 1Kg",
        },
        {
          item: "Greek yogurt",
          found: true,
          url: "https://www.aldi.ie/product/brooklea-greek-yogurt-000000000656970001",
          productName: "Greek Yogurt",
        },
        {
          item: "Eggs",
          found: true,
          url: "https://www.tesco.ie/shop/en-IE/products/999999999",
          productName: "Eggs",
        },
        {
          item: "Bananas",
          found: true,
          url: "https://www.tesco.ie/shop/en-IE/search?query=bananas",
          productName: "Bananas",
        },
        { item: "Milk", found: false, url: "", productName: "" },
      ],
    },
    seen,
  );
  assert.deepEqual(
    [...pages],
    [
      [
        "porridge oats",
        {
          url: "https://www.tesco.ie/shop/en-IE/products/313375618",
          name: "Tesco Porridge Oats 1Kg",
        },
      ],
    ],
  );
});

test("generated answers, reasoning and search queries cannot verify a guessed product link", () => {
  const url = "https://www.tesco.ie/shop/en-IE/products/999999999";
  const answer = { items: [{ item: "Eggs", found: true, url, productName: "Eggs" }] };
  const seen = [
    { type: "message", content: [{ type: "output_text", text: JSON.stringify(answer) }] },
    { type: "reasoning", summary: [{ text: url }] },
    { type: "web_search_call", action: { type: "search", query: url, sources: [] } },
  ].flatMap(searchSources);
  assert.deepEqual(seen, []);
  assert.equal(confirmedPages("tesco", answer, seen).size, 0);
});

test("search-returned sources and opened pages verify product links, still locked to the shop", () => {
  const url = "https://www.tesco.ie/shop/en-IE/products/313375618";
  const other = "https://www.aldi.ie/product/brooklea-greek-yogurt-000000000656970001";
  const seen = [
    {
      type: "web_search_call",
      action: {
        type: "search",
        sources: [
          { type: "url", url },
          { type: "url", url: other },
        ],
      },
    },
    { type: "web_search_call", action: { type: "open_page", url } },
  ].flatMap(searchSources);
  assert.deepEqual(seen, [url, other, url]);
  const pages = confirmedPages(
    "tesco",
    {
      items: [
        { item: "Oats", found: true, url, productName: "Porridge Oats" },
        { item: "Yogurt", found: true, url: other, productName: "Greek Yogurt" },
      ],
    },
    seen,
  );
  assert.deepEqual([...pages.keys()], ["oats"]);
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
  assert.equal(
    reply,
    "SuperValu list (3 items):\n- Manor Farm Irish Chicken Fillets (Score 88)\n- SuperValu Chickpeas in Water (Score 92)\n- Cherry tomatoes",
  );
  assert.equal(
    listReply("SuperValu", [{ name: "Milk", brand: null, score: null }], false),
    "Added to your SuperValu list (1 item):\n- Milk",
  );
});

test("an item with no saved product stays on the list as a name to look for in the shop", () => {
  const pick = plainPick("supervalu", "  wholemeal   wraps ");
  assert.equal(pick?.name, "Wholemeal wraps");
  assert.equal(pick?.score, null);
  assert.equal(
    pick?.url,
    "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=wholemeal%20wraps",
  );
  assert.equal(isPlainPick(pick?.url ?? ""), true);
  assert.equal(
    isPlainPick(
      "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/kerrygold-butter-id-1019632000",
    ),
    false,
  );
  assert.equal(plainPick("supervalu", " "), null);
  const sized = plainPick("supervalu", "salad leaves, 250 g");
  assert.equal(sized?.name, "Salad leaves, 250 g");
  assert.equal(
    sized?.url,
    "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=salad%20leaves",
  );
});

test("unscored products are kept, after the scored ones", () => {
  const p = (name: string, score: number | null) => ({
    name,
    brand: null,
    score,
    kind: "food",
    imageUrl: null,
    url: name,
  });
  assert.deepEqual(
    rankPicks([p("a", null), p("b", 60), p("c", 90)], 8).map((x) => x.name),
    ["c", "b", "a"],
  );
});

test("daily targets come from the person's own figures", () => {
  const man = { sex: "male", age: 30, heightCm: 180, weightKg: 80, activity: "moderate" } as const;
  assert.deepEqual(dailyTargets({ ...man, goal: "maintain" }), {
    ok: true,
    maintenance: 2750,
    calories: 2750,
    proteinMin: 96,
    proteinMax: 128,
    floored: false,
  });
  assert.deepEqual(dailyTargets({ ...man, goal: "lose" }), {
    ok: true,
    maintenance: 2750,
    calories: 2250,
    proteinMin: 128,
    proteinMax: 176,
    floored: false,
  });
  assert.deepEqual(dailyTargets({ ...man, goal: "gain" }), {
    ok: true,
    maintenance: 2750,
    calories: 3050,
    proteinMin: 128,
    proteinMax: 160,
    floored: false,
  });
});

test("a weight loss target never goes under the floor, and under 18s get no numbers", () => {
  const woman = {
    sex: "female",
    age: 45,
    heightCm: 165,
    weightKg: 60,
    activity: "sedentary",
    goal: "lose",
  } as const;
  const t = dailyTargets(woman);
  assert.equal(t.ok && t.calories, 1200);
  const small = dailyTargets({ ...woman, age: 60, heightCm: 155, weightKg: 50 });
  assert.equal(small.ok && small.calories, 1200);
  assert.equal(small.ok && small.floored, true);
  assert.match(
    targetsLine({ ...woman, age: 60, heightCm: 155, weightKg: 50 }),
    /lowest Sláinte suggests/,
  );
  assert.deepEqual(dailyTargets({ ...woman, age: 16 }), { ok: false, reason: "minor" });
  assert.match(targetsLine({ ...woman, age: 16 }), /under 18/);
  assert.deepEqual(dailyTargets({ ...woman, weightKg: 400 }), { ok: false, reason: "range" });
});

test("a deleted person's lists keep only shop products and the month", () => {
  const row = {
    shop: "supervalu",
    brand: "Glenisk",
    score: 91,
    created_at: "2026-12-22T09:12:51Z",
  };
  const kept = detachedProducts([
    {
      ...row,
      name: "Natural Yogurt",
      url: "https://shop.supervalu.ie/product/yogurt-id-1019632000",
    },
    {
      ...row,
      brand: null,
      score: null,
      name: "Cake for Mary",
      url: "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=cake",
    },
  ]);
  assert.deepEqual(kept, [
    {
      shop: "supervalu",
      name: "Natural Yogurt",
      brand: "Glenisk",
      score: 91,
      url: "https://shop.supervalu.ie/product/yogurt-id-1019632000",
      month: "2026-12-01",
    },
  ]);
});

test("a recipe card's figures are summed from ingredient weights and split by servings", async () => {
  const { recipeBlock } = await import("./agent2");
  const card = recipeBlock({
    title: "Chicken and potatoes",
    minutes: 35,
    servings: 2,
    ingredients: [
      {
        name: "chicken breast",
        quantity: 300,
        unit: "g",
        grams: 300,
        kcal_100g: 106,
        protein_100g: 24,
        carbs_100g: 0,
        fat_100g: 1.1,
      },
      {
        name: "potatoes",
        quantity: 400,
        unit: "g",
        grams: 400,
        kcal_100g: 77,
        protein_100g: 2,
        carbs_100g: 17,
        fat_100g: 0.1,
      },
      {
        name: "salt",
        quantity: null,
        unit: "",
        grams: 0,
        kcal_100g: 0,
        protein_100g: 0,
        carbs_100g: 0,
        fat_100g: 0,
      },
    ],
    steps: ["Roast at 200 C for 30 minutes."],
    source: null,
  });
  // (318 + 308) / 2 kcal, (72 + 8) / 2 protein, 68 / 2 carbs, (3.3 + 0.4) / 2 fat
  assert.deepEqual(card?.perServing, { kcal: 313, protein: 40, carbs: 34, fat: 2 });
  assert.equal(card?.ingredients[2]?.quantity, null);
});

test("a recipe's stated calories give way to its macros when they cannot both be true", async () => {
  const { recipeBlock } = await import("./agent2");
  const card = recipeBlock({
    title: "Oats",
    minutes: 5,
    servings: 1,
    ingredients: [
      {
        name: "oats",
        quantity: 100,
        unit: "g",
        grams: 100,
        kcal_100g: 900,
        protein_100g: 10,
        carbs_100g: 60,
        fat_100g: 8,
      },
    ],
    steps: ["Cook."],
    source: null,
  });
  assert.equal(card?.perServing.kcal, 352);
});

test("a recipe with no steps, or a workout with no exercises, makes no card", async () => {
  const { recipeBlock, workoutBlock } = await import("./agent2");
  assert.equal(
    recipeBlock({
      title: "x",
      minutes: 1,
      servings: 1,
      ingredients: [{ name: "a", quantity: 1, unit: "", grams: 1 }],
      steps: [],
      source: null,
    }),
    null,
  );
  assert.equal(
    workoutBlock({ name: "x", minutes: 10, equipment: "None", warmup: null, exercises: [] }),
    null,
  );
});

test("a recipe source is kept only with a real https address", async () => {
  const { recipeBlock } = await import("./agent2");
  const base = {
    title: "x",
    minutes: 1,
    servings: 1,
    ingredients: [{ name: "a", quantity: 1, unit: "", grams: 1 }],
    steps: ["Do it."],
  };
  assert.equal(
    recipeBlock({ ...base, source: { name: "Someone", url: "not a link" } })?.source,
    null,
  );
  assert.deepEqual(
    recipeBlock({
      ...base,
      source: { name: "Bord Bia: Fish pie", url: "https://www.bordbia.ie/x" },
    })?.source,
    { name: "Bord Bia: Fish pie", url: "https://www.bordbia.ie/x" },
  );
});

test("product cards show only figures the label states", async () => {
  const { labelFacts } = await import("./agent2");
  assert.deepEqual(labelFacts({ energyKcal100g: 246.4, fibre100g: 6.52, salt100g: 0.9 }), [
    "Energy 246 kcal",
    "Fibre 6.5 g",
    "Salt 0.9 g",
  ]);
});

test("the agent is given the person's real calculator result, steps and calendar, and told when there are none", async () => {
  const { appContext, cleanSteps } = await import("./appContext");
  const today = "2027-01-01";
  const full = appContext({
    today,
    targets: {
      sex: "male",
      age: 34,
      heightCm: 180,
      weightKg: 82,
      activity: "moderate",
      goal: "lose",
      meals: 4,
      calories: 2200,
      proteinG: 160,
      carbsG: 225,
      fatG: 73,
    },
    workouts: [
      { day: "2026-12-30", workout: "Full body", status: "completed" },
      { day: "2027-01-02", workout: "Upper body", status: "planned" },
    ],
    walks: [{ day: "2026-12-31", distanceM: 5200, durationS: 3300 }],
    lists: [
      { shopName: "SuperValu", waiting: 12 },
      { shopName: "Tesco", waiting: 3 },
    ],
    steps: cleanSteps(
      {
        goal: 10000,
        days: [
          { day: today, steps: 6420 },
          { day: "2026-12-31", steps: 11200 },
          { day: "2027-01-05", steps: 99 },
          { day: "nope", steps: 5 },
        ],
      },
      today,
    ),
  });
  assert.match(full, /2,200 kcal, 160 g protein, 225 g carbs and 73 g fat a day, to lose weight/);
  assert.match(full, /about 550 kcal and 40 g protein a meal/);
  assert.match(full, /Steps today so far: 6,420, 3,580 short of their goal of 10,000/);
  assert.match(full, /Earlier days: Yesterday 11,200\./);
  assert.doesNotMatch(full, /99|nope/);
  assert.match(full, /- Tomorrow: Upper body \(planned\)/);
  assert.match(full, /Sessions done in the last 7 days: 1/);
  assert.match(full, /walks in the last 14 days: 1, 5\.2 km in all/);
  assert.match(full, /SuperValu shopping list: 12 items waiting/);
  assert.match(full, /Tesco shopping list: 3 items waiting/);

  const empty = appContext({
    today,
    targets: null,
    workouts: [],
    walks: [],
    lists: [],
    steps: cleanSteps(undefined, today),
  });
  assert.match(empty, /Protein calculator: not filled in yet/);
  assert.match(empty, /Steps: none from their phone/);
  assert.match(empty, /Training calendar: nothing on it/);
  assert.doesNotMatch(empty, /kcal/);
});
