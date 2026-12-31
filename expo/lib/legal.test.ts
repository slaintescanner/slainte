import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import contract from "./api-contract.json";
import { legalLinks } from "./legal";

const site = join(import.meta.dir, "../../src/routes");
const links = readFileSync(join(site, "api/public/app.links.ts"), "utf8");
const operation = (contract.operations as { name: string; public: boolean; output: { required?: string[] } }[]).find((o) => o.name === "getAppLinks")!;

describe("legal links beside sign-in", () => {
  test("offer the Privacy Policy and the Terms of Use, in that order", () => {
    expect(legalLinks.map((l) => l.label)).toEqual(["Privacy Policy", "Terms of Use"]);
  });

  test("are handed out without signing in", () => {
    expect(operation.public).toBe(true);
    for (const { link } of legalLinks) expect(operation.output.required ?? []).toContain(link);
  });

  test("each lead to a page the site really has", () => {
    for (const { link } of legalLinks) {
      expect(links).toContain(`${link}: \`\${origin}/${link}\``);
      expect(existsSync(join(site, `${link}.tsx`))).toBe(true);
    }
  });
});
