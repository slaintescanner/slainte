import { test } from "node:test";
import assert from "node:assert/strict";
import { isModuleLoadError } from "./module-load-error";

test("failed browser module imports require a fresh document", () => {
  for (const message of [
    "Importing a module script failed.",
    "Failed to fetch dynamically imported module: https://example.com/assets/page.js",
    "error loading dynamically imported module: https://example.com/assets/page.js",
    "Failed to load module script: Expected a JavaScript module script",
    "Loading chunk 123 failed.",
  ]) {
    assert.equal(isModuleLoadError(new TypeError(message)), true, message);
  }
});

test("ordinary route and data errors retain the existing retry", () => {
  for (const error of [new Error("Network request failed"), new Error("Unauthorized"), null, {}, undefined]) {
    assert.equal(isModuleLoadError(error), false);
  }
});