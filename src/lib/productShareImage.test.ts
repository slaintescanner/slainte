import { test } from "node:test";
import assert from "node:assert/strict";
import { productShareImage } from "./productShareImage";
import ballymaloePhoto from "../assets/ballymaloe-mayo.jpg.asset.json";
import ballymaloeSharePhoto from "../assets/ballymaloe-mayo-share.jpg.asset.json";

test("uploaded product photos resolve against the public site", () => {
  assert.equal(
    productShareImage("/__l5e/assets-v1/a9335ce5-5d1a-4331-8865-936647a0856f/banor-sheep-milk-hand-cream.webp"),
    "https://tryslainte.ie/__l5e/assets-v1/a9335ce5-5d1a-4331-8865-936647a0856f/banor-sheep-milk-hand-cream.webp",
  );
});

test("Ballymaloe uses the share-sized rendition of its displayed photo", () => {
  const expected = `https://tryslainte.ie${ballymaloeSharePhoto.url}`;
  assert.equal(productShareImage(ballymaloePhoto.url), expected);
  assert.equal(productShareImage(`https://tryslainte.ie${ballymaloePhoto.url}`), expected);
});

test("existing HTTPS product photos retain their URL and sizing parameters", () => {
  const image = "https://www.doorstep.ie/images/product.webp?width=1200&height=630";
  assert.equal(productShareImage(image), image);
});

test("missing, malformed and non-HTTPS images are omitted", () => {
  for (const image of [undefined, null, "", "https://", "http://example.com/photo.jpg", "//example.com/photo.jpg", "photo.jpg", "data:image/png;base64,abc"]) {
    assert.equal(productShareImage(image), undefined);
  }
});