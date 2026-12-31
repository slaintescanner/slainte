import { describe, expect, test } from "bun:test";

import { noteCount, notePreview, shopNotes } from "./shopping-notes";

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

  test("ticked items sink to the bottom and are not counted as left", () => {
    const [note] = shopNotes([item("a", "tesco", "added"), item("b", "tesco"), item("c", "tesco", "failed")], SHOPS);
    expect(note?.items.map((i) => i.id)).toEqual(["b", "c", "a"]);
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
