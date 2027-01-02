import { describe, expect, test } from "bun:test";

import { noteAisles, noteCount, notePreview, shopNotes } from "./shopping-notes";

const SHOPS = [
  { id: "dunnes", name: "Dunnes Stores" },
  { id: "tesco", name: "Tesco" },
  { id: "supervalu", name: "SuperValu" },
];
const item = (id: string, shop: string, status: "pending" | "added" | "failed" = "pending") => ({ id, shop, status });

describe("shopNotes", () => {
  test("makes one note per shop, in the My Shops order", () => {
    const notes = shopNotes([item("a", "supervalu"), item("b", "dunnes"), item("c", "supervalu")], SHOPS);
    expect(notes.map((n) => n.name)).toEqual(["Dunnes Stores", "SuperValu"]);
    expect(notes[1]?.items.map((i) => i.id)).toEqual(["a", "c"]);
  });

  test("ticked items are not counted as left", () => {
    const [note] = shopNotes([item("a", "tesco", "added"), item("b", "tesco"), item("c", "tesco", "failed")], SHOPS);
    expect(note?.items.map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(note?.left).toBe(2);
  });

  test("keeps a list for a shop Sláinte no longer opens", () => {
    const [note] = shopNotes([item("a", "lidl")], SHOPS);
    expect(note).toMatchObject({ name: "Lidl", opens: false });
  });
});

test("noteCount", () => {
  expect(noteCount(8, 8)).toBe("8 items");
  expect(noteCount(3, 8)).toBe("3 of 8 left");
  expect(noteCount(0, 8)).toBe("All 8 ticked off");
  expect(noteCount(1, 1)).toBe("1 item");
});

describe("notePreview", () => {
  test("names the first three things and counts the rest", () => {
    expect(notePreview(["Eggs, 6", "Cucumber, 1", "Baked Beans", "Rice", "Bread"])).toBe("Eggs, Cucumber, Baked Beans and 2 more");
  });
  test("lists a short list in full", () => {
    expect(notePreview(["Eggs", "Cucumber"])).toBe("Eggs, Cucumber");
  });
});

describe("noteAisles", () => {
  const line = (id: string, section: string | null, status = "pending") => ({ id, shop: "tesco", status, section });

  test("groups a list under its aisles in the order sent, ticked items last in each", () => {
    const aisles = noteAisles([line("a", "Fruit and veg", "added"), line("b", "Fruit and veg"), line("c", "Dairy and eggs"), line("d", null)]);
    expect(aisles.map((a) => [a.title, a.items.map((i) => i.id), a.left])).toEqual([
      ["Fruit and veg", ["b", "a"], 1],
      ["Dairy and eggs", ["c"], 1],
      ["Other", ["d"], 1],
    ]);
  });

  test("an aisle that is all ticked off sinks below the ones still to do", () => {
    const aisles = noteAisles([line("a", "Bakery", "added"), line("b", "Cupboard")]);
    expect(aisles.map((a) => a.title)).toEqual(["Cupboard", "Bakery"]);
  });

  test("a list saved before aisles stays one plain list, ticked items at the bottom", () => {
    const aisles = noteAisles([line("a", null, "added"), line("b", null)]);
    expect(aisles).toHaveLength(1);
    expect(aisles[0]?.title).toBeNull();
    expect(aisles[0]?.items.map((i) => i.id)).toEqual(["b", "a"]);
  });
});
