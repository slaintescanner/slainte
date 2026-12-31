import { test } from "node:test";
import assert from "node:assert/strict";
import { readShopPageLabel, shopPageProductName } from "./shopPageLabel";

// Visible text of real product pages, as a phone browser gives it.
const SUPERVALU =
  "Lifestyle\n\nOrganic\n\nIngredients\nOrganic Coconut Kernel Extract, Water\nAllergy Advice\nCereals Containing Gluten\nFree From\nNutrition Information\n\t\nPer 100ml\n\nEnergy\t\n60kJ\n\n\t\n250kcal\n\nFat\t\n6g\n\nof which saturates\t\n5.7g\n\nCarbohydrate\t\n1.3g\n\nof which sugars\t\n0.8g\n\nFibre\t\n0.5g\n\nProtein\t\n0.5g\n\nSalt\t\n0.006g\nPreparation & Usage\n";
const TESCO =
  "One tortilla\n\nEnergy384kJ91kcal5%of an adult reference intake\n\nFat1.7gmedium2%\n\nTypical values per 100g: Energy 1238kJ / 293kcal\n\nIngredients\n\nIngredients\n\nINGREDIENTS: Wheat Flour [Wheat Flour, Calcium], Water, Palm Oil, Salt, Wheat Starch.\n\nNutrition information\n\nTypical Values\tPer 100g\tOne tortilla (31g)\t%RI*\nEnergy\t1238kJ / 293kcal\t384kJ / 91kcal\t5%\nFat\t5.3g\t1.7g\t2%\t70g\nSaturates\t2.7g\t0.8g\nCarbohydrate\t51.3g\t15.9g\nSugars\t2.4g\t0.8g\nFibre\t4.4g\t1.4g\nProtein\t7.9g\t2.4g\nSalt\t0.68g\t0.21g\n";

test("reads a SuperValu page and puts swapped energy units right", () => {
  const label = readShopPageLabel(SUPERVALU);
  assert.equal(label.ingredients, "Organic Coconut Kernel Extract, Water");
  assert.deepEqual(label.nutriments, {
    fat_100g: 6,
    "saturated-fat_100g": 5.7,
    carbohydrates_100g: 1.3,
    sugars_100g: 0.8,
    fiber_100g: 0.5,
    proteins_100g: 0.5,
    salt_100g: 0.006,
    "energy-kcal_100g": 60,
  });
});

test("takes the per 100 g column, never the serving column", () => {
  const label = readShopPageLabel(TESCO);
  assert.match(label.ingredients ?? "", /^Wheat Flour \[Wheat Flour, Calcium\], Water, Palm Oil/);
  assert.equal(label.nutriments["fat_100g"], 5.3);
  assert.equal(label.nutriments["salt_100g"], 0.68);
  assert.equal(label.nutriments["energy-kcal_100g"], 293);
});

test("gives no nutrition when the serving column comes first", () => {
  const text =
    "Ingredients\nOats, Honey\nPer serving  Per 100g\nEnergy 90kcal 300kcal\nFat 2g 7g\nSaturates 1g 3g\nSugars 4g 12g\nSalt 0.1g 0.3g\n";
  assert.deepEqual(readShopPageLabel(text).nutriments, {});
});

for (const header of [
  "Typical values Per 30g serving Per 100g",
  "Half pack (150g) Per 100g",
  "Nutrition Information\nPer serving (30g)\nPer 100g",
]) {
  test(`rejects serving-first header: ${header.replace(/\n/g, " ")}`, () => {
    const text = `${header}\nEnergy\n90kcal\n450kcal\nFat\n2g\n10g\nSaturates\n1g\n5g\nSugars\n4g\n20g\nSalt\n0.1g\n0.5g\n`;
    assert.deepEqual(readShopPageLabel(text).nutriments, {});
  });
}

test("joins a Dunnes list printed one ingredient per line", () => {
  const text =
    "Ingredients\n\nCow's Milk\n\nStrawberry Compote (Strawberries (5.2%), Sugar, Pectin)\n\nSugar\n\nLive Cultures (Milk)\n\nAllergy Advice\n\nFor allergens, see ingredients in bold.\n\nper 100g% RI\nEnergy 351kJ4.18%\n84kcal4.2%\nFat 3.3g4.71%\nof which saturates 2.2g11%\nCarbohydrate 9.7g3.73%\nof which sugars 9.6g10.67%\nProtein 3.7g7.4%\nSalt 0.1g1.67%\n";
  const label = readShopPageLabel(text);
  assert.equal(
    label.ingredients,
    "Cow's Milk, Strawberry Compote (Strawberries (5.2%), Sugar, Pectin), Sugar, Live Cultures (Milk)",
  );
  assert.equal(label.nutriments["sugars_100g"], 9.6);
  assert.equal(label.nutriments["energy-kcal_100g"], 84);
});

test("does not take a menu link for an ingredient list", () => {
  const text =
    "Cooking\nIngredients\nBreadcrumbs & Stuffing\nGravy\nProduct\nIngredients\nHerbs & Spices\n";
  assert.equal(readShopPageLabel(text).ingredients, null);
});

for (const text of ["Ingredients\nGluten Free\nNutrition Information", "Ingredients: Baking"]) {
  test(`rejects a lone menu label: ${text.replace(/\n/g, " ")}`, () => {
    assert.equal(readShopPageLabel(text, "Oat biscuits").ingredients, null);
  });
}

test("retains a stated single ingredient matching the product, not an inferred one", () => {
  assert.equal(
    readShopPageLabel("Ingredients\nHoney\nNutrition Information", "Honey").ingredients,
    "Honey",
  );
  assert.equal(readShopPageLabel("Nutrition Information", "Honey").ingredients, null);
});

test("gives nothing for a page with no label", () => {
  assert.deepEqual(
    readShopPageLabel("Lip Sleep Mask\n65 g\nProduct Details\nHelps moisturise lips overnight."),
    { ingredients: null, nutriments: {} },
  );
});

test("rejects a table whose figures cannot be true", () => {
  const text = "Per 100g\nFat 2g\nof which saturates 9g\nCarbohydrate 10g\nSalt 1g\n";
  assert.deepEqual(readShopPageLabel(text).nutriments, {});
});

test("drops the shop's suffix", () => {
  assert.equal(
    shopPageProductName("Frontier Foods Organic Light Coconut Milk (400 ml) - Storefront EN"),
    "Frontier Foods Organic Light Coconut Milk (400 ml)",
  );
  assert.equal(shopPageProductName("Lip Sleep Mask | ALDI IE"), "Lip Sleep Mask");
});

const TABLE =
  "Nutrition Information\nPer 100g\nEnergy 1498kJ 353kcal\nFat 1g\nof which saturates 0.4g\nCarbohydrate 72.4g\nof which sugars 2g\nFibre 3g\nProtein 12.1g\nSalt 0.01g\n";

test("reads a declared zero without units, but not an unlabelled nonzero figure", () => {
  const text =
    "Ingredients\nTuna, Water, Salt\nNutrition Information\nPer 100g\nEnergy 109kcal\nFat 1g\nof which saturates 0.3g\nCarbohydrate\n0\nof which sugars\n0\nFibre\n0\nProtein 25g\nSalt 0.73g\n";
  const label = readShopPageLabel(text);
  assert.equal(label.nutriments["carbohydrates_100g"], 0);
  assert.equal(label.nutriments["sugars_100g"], 0);
  assert.equal(label.nutriments["fiber_100g"], 0);
  assert.equal(
    readShopPageLabel(text.replace("Carbohydrate\n0", "Carbohydrate\n12")).nutriments[
      "carbohydrates_100g"
    ],
    undefined,
  );
  assert.equal(
    readShopPageLabel(text.replace("Carbohydrate\n0", "Carbohydrate\n10")).nutriments[
      "carbohydrates_100g"
    ],
    undefined,
  );
  assert.equal(
    readShopPageLabel(text.replace("Carbohydrate\n0", "Carbohydrate\n10.0")).nutriments[
      "carbohydrates_100g"
    ],
    undefined,
  );
});

test("keeps the single ingredient of a one-ingredient food when the page prints its table", () => {
  const text = `Lifestyle\nLow Fat\nSuitable for Vegetarians\nIngredients\nDurum WHEAT Semolina\nAllergy Advice\nWheat\nContains\n${TABLE}`;
  const label = readShopPageLabel(text, "Roma Pasta Spaghetti (500 g)");
  assert.equal(label.ingredients, "Durum WHEAT Semolina");
  assert.equal(label.nutriments["proteins_100g"], 12.1);
});

test("a lone line under Ingredients still needs a table, a closed section and to read as an ingredient", () => {
  assert.equal(
    readShopPageLabel("Ingredients\nDurum WHEAT Semolina\nAllergy Advice\nWheat", "Roma Pasta")
      .ingredients,
    null,
  );
  assert.equal(
    readShopPageLabel(`Ingredients\nGluten Free\n${TABLE}`, "Oat biscuits").ingredients,
    null,
  );
  assert.equal(
    readShopPageLabel(
      `Ingredients\nHerbs\nStorage\nIngredients\nSemolina\n${TABLE}`,
      "Oat biscuits",
    ).ingredients,
    null,
  );
  assert.equal(
    readShopPageLabel(`Ingredients\nSee pack for details\n${TABLE}`, "Oat biscuits").ingredients,
    null,
  );
});

// Myprotein states the serving size on its own lines above the table, then 100 g first.
const MYPROTEIN_BAR =
  "12 x 65g (780g)\n\nServing Size: 65g\n\nServings Per Container: 12\n\n \tPer 100g\tPer Serving\nEnergy\t1595kJ/380kcal\t1037kJ/247kcal\nFat\t12g\t7,8g\nof which saturates\t9,1g\t5,9g\nCarbohydrate\t45g\t29g\nof which sugars\t13g\t8,5g\nFibre\t2,0g\t1,3g\nProtein\t25g\t16g\nSalt\t1,0g\t0,65g\nIngredients\n\nProtein Blend (Milk) (Whey Protein Concentrate, Caseinate), Humectant (Vegetable Glycerol), Vegetable Oils (Palm, Palm Kernel, Rapeseed), Sugar.\n";

test("reads a table that follows a serving size line when 100 g is the first column", () => {
  const label = readShopPageLabel(MYPROTEIN_BAR);
  assert.match(label.ingredients ?? "", /^Protein Blend \(Milk\)/);
  assert.deepEqual(label.nutriments, {
    fat_100g: 12,
    "saturated-fat_100g": 9.1,
    carbohydrates_100g: 45,
    sugars_100g: 13,
    fiber_100g: 2,
    proteins_100g: 25,
    salt_100g: 1,
    "energy-kcal_100g": 380,
  });
});

test("a serving size line does not excuse a serving column that comes first", () => {
  const label = readShopPageLabel(
    "Ingredients\nOats, Honey\nServing Size: 30g\nPer serving\tPer 100g\nEnergy 90kcal 300kcal\nFat 2g 7g\nSaturates 1g 3g\nSugars 4g 12g\nSalt 0.1g 0.3g\n",
  );
  assert.deepEqual(label.nutriments, {});
});

test("reads a '100g contains' column and a one-line 100% ingredient", () => {
  const label = readShopPageLabel(
    "NUTRITIONAL INFORMATION\nTypical Values\t100g contains\tA serving contains\n\nEnergy\t2603kJ\t390kJ\nEnergy\t628kcal\t94kcal\nFat\t49g\t7.3g\n.\tof which saturates\t7.2g\t1.1g\nCarbohydrate\t16g\t2.4g\n.\tof which sugars\t5.4g\t0.8g\nFibre\t8.0g\t1.2g\nProtein\t28g\t4.2g\nSalt\t0.02g\t0g\nIngredients\nIngredients: Peanuts (100%).\nFor allergens, see ingredients in bold.\n",
    "All-Natural Peanut Butter",
  );
  assert.equal(label.ingredients, "Peanuts (100%)");
  assert.equal(label.nutriments["fat_100g"], 49);
  assert.equal(label.nutriments["proteins_100g"], 28);
  assert.equal(label.nutriments["energy-kcal_100g"], 628);
});
