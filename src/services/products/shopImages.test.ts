import { test } from "node:test";
import assert from "node:assert/strict";
import { labelPhotoUrls } from "./shopImages";

test("label photos go first and the front of the pack last", () => {
  assert.deepEqual(
    labelPhotoUrls([
      { url: "https://m.media-amazon.com/images/I/front.jpg" },
      { url: "https://m.media-amazon.com/images/I/side.jpg" },
      { url: "https://m.media-amazon.com/images/I/back.jpg", alt: "Ingredients list" },
      { url: "https://m.media-amazon.com/images/I/side.jpg" },
    ]),
    [
      "https://m.media-amazon.com/images/I/back.jpg",
      "https://m.media-amazon.com/images/I/side.jpg",
      "https://m.media-amazon.com/images/I/front.jpg",
    ],
  );
});

test("only public https photos are passed on", () => {
  assert.deepEqual(
    labelPhotoUrls([
      { url: "http://shop.example.com/images/a.jpg" },
      { url: "https://127.0.0.1/images/a.jpg" },
      { url: "https://localhost/images/a.jpg" },
      { url: "https://printer.local/images/a.jpg" },
      { url: "https://user:pw@shop.example.com/images/a.jpg" },
      { url: "https://shop.example.com:8443/images/a.jpg" },
      { url: "https://shop.example.com/assets/logo.png" },
      { url: "https://shop.example.com/product/page" },
      { url: "data:image/png;base64,AAAA" },
      { url: "not a url" },
    ]),
    [],
  );
});

test("no more than six photos are read", () => {
  const many = Array.from({ length: 9 }, (_, i) => ({ url: `https://shop.example.com/images/${i}.jpg` }));
  assert.equal(labelPhotoUrls(many).length, 6);
});
