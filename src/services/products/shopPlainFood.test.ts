import { test } from "node:test";
import assert from "node:assert/strict";
import { singleIngredientFood, withTraceSaturates } from "./shopPlainFood";

test("a plainly named fresh food is its own single ingredient", () => {
  assert.equal(singleIngredientFood("SuperValu Fresh Irish Whole Milk (2 L)"), "Milk");
  assert.equal(singleIngredientFood("SuperValu Large Fresh Irish Eggs (12 Piece)"), "Eggs");
  assert.equal(singleIngredientFood("Boyne Valley Honey Squeezy (500 g)"), "Honey");
  assert.equal(singleIngredientFood("SuperValu Fresh Irish Chicken Fillets (500 g)"), "Chicken");
  assert.equal(singleIngredientFood("Signature Tastes 5oz Beef Striploin Steaks (400 g)"), "Beef");
  assert.equal(singleIngredientFood("Loose Skin-on Salmon Darnes (1 kg)"), "Salmon");
  assert.equal(singleIngredientFood("SuperValu Olive Oil (1 L)"), "Olive oil");
});

test("fresh cream and big cuts of meat are their own single ingredient", () => {
  for (const name of [
    "Dunnes Stores Fresh Irish Cream 250ml",
    "Dunnes Stores Double Cream 250ml",
    "Dunnes Stores Whipping Cream 250ml",
    "Dunnes Stores Single Cream 250ml",
    "Avonmore Fresh Cream 500ml",
  ])
    assert.equal(singleIngredientFood(name), "Cream", name);
  for (const name of [
    "Dunnes Stores Irish Beef Roasting Joint (1.2kg)",
    "Dunnes Stores Fresh Irish Beef Housekeepers Cut",
    "Dunnes Stores Irish Hereford Beef Housekeeper's Cut 1kg",
    "Dunnes Stores Irish Angus Beef Rib Roast",
    "Dunnes Stores Irish Beef Round Roast 900g",
    "Dunnes Stores Irish Beef Brisket",
    "Dunnes Stores Irish Silverside",
    "Dunnes Stores Diced Beef 400g",
    "Dunnes Stores Irish Stewing Beef",
    "Bone-In Irish Beef Rib Roast",
  ])
    assert.equal(singleIngredientFood(name), "Beef", name);
  assert.equal(singleIngredientFood("Dunnes Stores Irish Leg of Lamb"), "Lamb");
  assert.equal(singleIngredientFood("Dunnes Stores Irish Lamb Shoulder 1.5kg"), "Lamb");
  assert.equal(singleIngredientFood("Dunnes Stores Irish Pork Belly"), "Pork");
  assert.equal(singleIngredientFood("Dunnes Stores Irish Turkey Crown 2kg"), "Turkey");
});

test("made-up or mixed products still need their own ingredient list", () => {
  for (const name of [
    "Cadbury Dairy Milk (110 g)",
    "Alpro Oat Milk (1 L)",
    "Avonmore Chocolate Milk (500 ml)",
    "Cadbury Creme Eggs (5 Piece)",
    "Honey & Mustard Dressing",
    "Honey Nut Cornflakes",
    "Marinated Chicken Fillets (400 g)",
    "Chicken Curry (1 kg)",
    "Breaded Cod Fillets",
    "Smoked Salmon Fillets",
    "Spelt & Honey Bread",
    "HB Vanilla Ice Cream (1 L)",
    "Avonmore Sour Cream 200ml",
    "Heinz Salad Cream",
    "Avonmore Whipped Cream 250g",
    "Avonmore Light Cream 250ml",
    "Avonmore Cooking Cream",
    "Nivea Hand Cream 100ml",
    "Baileys Irish Cream",
    "Dunnes Stores Roast Beef Slices",
    "Deli Roast Chicken Breast",
    "Slow Cooked Beef Brisket",
    "Seasoned Pork Belly",
    "Corned Beef Silverside",
    "Dunnes Stores BBQ Pork Ribs",
    "Sticky Pork Ribs",
    "Chinese Style Pork Ribs",
    "Teriyaki Beef Strips",
    "Fajita Chicken Strips",
    "Sweet Chilli Turkey Crown",
    "Garlic Lamb Shoulder",
    "Rosemary Lamb Leg Joint",
    "Dunnes Stores Spiced Beef Silverside",
    "Peppered Beef Steak",
    "Honey Glazed Pork Ribs",
    "Lemon Herb Chicken Breasts",
    "Mint Lamb Chops",
    "Peri Peri Chicken Strips",
    "Basted Turkey Crown",
    "Ready To Roast Beef Joint",
    "Elmlea Double Cream",
  ])
    assert.equal(singleIngredientFood(name), null, name);
});

test("saturates left off a near fat-free panel are read as at most the fat", () => {
  assert.deepEqual(withTraceSaturates({ fat_100g: 0.1, sugars_100g: 22.8 }), {
    fat_100g: 0.1,
    sugars_100g: 22.8,
    "saturated-fat_100g": 0.1,
  });
  assert.equal(
    withTraceSaturates({ fat_100g: 3, sugars_100g: 5 })["saturated-fat_100g"],
    undefined,
  );
  assert.equal(
    withTraceSaturates({ fat_100g: 0.2, "saturated-fat_100g": 0 })["saturated-fat_100g"],
    0,
  );
});
