import { test } from "node:test";
import assert from "node:assert/strict";
import { shopTitle } from "./shopTitle";

test("a marketplace title keeps only what the product is called", () => {
  assert.equal(
    shopTitle(
      "NIVEA MEN Deep Cleaning Face Wash Protect & Care (100 ml) Deep Cleaning Facial Cleanser with Aloe Vera and Pro Vitamin B5, Removes Dirt and Oil, Unclogs Pores",
    ),
    "NIVEA MEN Deep Cleaning Face Wash Protect & Care",
  );
  assert.equal(
    shopTitle(
      "Neutrogena Clear & Defend Face Wash (1x 200ml), Oil-Free Facial Cleanser for Spot-Prone Skin, Facial Wash with Purifying 2% Salicylic Acid to Help Prevent Break",
    ),
    "Neutrogena Clear & Defend Face Wash",
  );
  assert.equal(
    shopTitle("CeraVe Hydrating Cleanser 236ml with Hyaluronic Acid and 3 Essential Ceramides for Normal to Dry Skin"),
    "CeraVe Hydrating Cleanser",
  );
});

test("a supermarket title loses its pack size and the brand shown beside it", () => {
  assert.equal(shopTitle("Roma Pasta Spaghetti (500 g)"), "Roma Pasta Spaghetti");
  assert.equal(shopTitle("SuperValu Fresh Irish Whole Milk (2 L)", "SuperValu"), "Fresh Irish Whole Milk");
  assert.equal(shopTitle("Kerrygold Creamery Butter 454 g", "Kerrygold"), "Creamery Butter");
  assert.equal(shopTitle("Barry's Tea", "Barry's"), "Barry's Tea");
  assert.equal(
    shopTitle("Beauty of Joseon- Green Plum Refreshing Cleanser - 100 Ml, for Everyday Personal Care", "Beauty of Joseon"),
    "Green Plum Refreshing Cleanser",
  );
});

test("a short plain name is left alone", () => {
  assert.equal(shopTitle("Heinz Tomato Ketchup"), "Heinz Tomato Ketchup");
  assert.equal(shopTitle("7UP"), "7UP");
});
