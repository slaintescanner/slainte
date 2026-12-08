import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

// Read-only audit. No dependency installation, file deletion, or secret output.
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
const sha = git("rev-parse", "HEAD").trim();
const read = (p) => readFileSync(path.join(root, p), "utf8");
const manifest = JSON.parse(read("package.json"));
const auditFiles = new Set(["scripts/audit-repository.mjs", ".github/workflows/repository-audit.yml"]);
const isSensitive = (p) => /(^|\/)(?:\.env(?:\.|$)|\.npmrc$|\.netrc$|.*\.(?:pem|p12|pfx|key)$)/i.test(p);
const isHistorical = (p) => /^(?:archive|docs|\.lovable)\//.test(p) || /^(?:README|AGENTS|CHANGELOG|roadmap)\.md$/.test(p);
const active = tracked.filter((p) => !isSensitive(p) && !isHistorical(p) && !auditFiles.has(p) && p !== "package.json" && p !== "bun.lock");
const texts = new Map();
const skipped = [];
for (const p of active) {
  const b = readFileSync(path.join(root, p));
  if (b.includes(0)) { skipped.push(p); continue; }
  // Latin-1/binary assets without NUL are not interpreted as source.
  if (/\.(?:png|jpe?g|webp|gif|ico|avif|woff2?|ttf|otf|mp[34]|pdf|zip)$/i.test(p)) { skipped.push(p); continue; }
  texts.set(p, b.toString("utf8"));
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const specs = new Map();
const dynamic = [];
for (const [p, text] of texts) {
  const imports = [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*|\brequire\s*\(\s*|@import\s*)["\x27]([^"\x27\r\n]+)["\x27]/g)].map((m) => m[1]);
  specs.set(p, imports);
  if (/import\.meta\.glob\s*\(|\b(?:import|require)\s*\(\s*[^"\x27\s]/.test(text)) dynamic.push(p);
}
const moduleKey = (p) => p.split(/[?#]/)[0].replace(/\.(?:[cm]?[jt]sx?)$/, "").replace(/\/index$/, "");
const resolve = (p, spec) => spec.startsWith("@/") ? path.posix.normalize("src/" + spec.slice(2)) : spec.startsWith(".") ? path.posix.normalize(path.posix.join(path.posix.dirname(p), spec)) : null;
const inbound = new Map();
for (const [p, imports] of specs) for (const spec of imports) {
  const target = resolve(p, spec); if (!target) continue;
  const key = moduleKey(target); if (!inbound.has(key)) inbound.set(key, new Set()); inbound.get(key).add(p);
}
// Bun text lockfile is JSON with optional trailing commas; strip only commas outside strings.
function parseLock(s) {
  let out = "", string = false, escaped = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (string) { out += c; if (escaped) escaped = false; else if (c === "\\") escaped = true; else if (c === '"') string = false; continue; }
    if (c === '"') { string = true; out += c; continue; }
    if (c === "," && /^\s*[}\]]/.test(s.slice(i + 1))) continue;
    out += c;
  }
  return JSON.parse(out);
}
const incoming = new Map();
let lockStatus = "parsed";
try {
  const lock = parseLock(read("bun.lock"));
  if (!lock.packages || typeof lock.packages !== "object") throw new Error("Missing packages");
  for (const [key, tuple] of Object.entries(lock.packages)) {
    if (!Array.isArray(tuple)) continue;
    for (const entry of tuple) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      for (const field of ["dependencies", "optionalDependencies", "peerDependencies"]) {
        for (const name of Object.keys(entry[field] || {})) {
          if (!incoming.has(name)) incoming.set(name, new Set());
          incoming.get(name).add(`${key} (${field})`);
        }
      }
    }
  }
} catch { lockStatus = "unparsed — no removal can pass"; }
const protectedPkg = /^(?:@lovable\.dev\/|@supabase\/|@stripe\/|@tanstack\/|@react-email\/|@types\/|@eslint\/|@tailwindcss\/|@vitejs\/|@zxing\/|(?:react|react-dom|vite|nitro|stripe|postgres|drizzle-kit|drizzle-orm|tailwindcss|typescript|typescript-eslint|prettier|eslint(?:-.*)?|posthog-js|barcode-detector|vite-tsconfig-paths|zod|tw-animate-css)$)/;
function packageRefs(name) {
  const token = new RegExp("(^|[^a-zA-Z0-9_@/.-])" + esc(name) + "(?=$|[^a-zA-Z0-9_.-])", "m");
  return [...texts].filter(([p, t]) => token.test(t) || (specs.get(p) || []).some((s) => s === name || s.startsWith(name + "/"))).map(([p]) => p);
}
const packages = [];
for (const [group, deps] of Object.entries({ runtime: manifest.dependencies || {}, dev: manifest.devDependencies || {} })) {
  for (const name of Object.keys(deps).sort()) {
    const refs = packageRefs(name);
    const scriptUse = Object.values(manifest.scripts || {}).some((s) => new RegExp("(^|[^a-zA-Z0-9_@/.-])" + esc(name) + "(?=$|[^a-zA-Z0-9_.-])").test(s));
    const consumers = [...(incoming.get(name) || [])].sort();
    const protectedByRole = group === "dev" || protectedPkg.test(name) || scriptUse;
    const grade = refs.length || protectedByRole ? "KEEP" : consumers.length || lockStatus !== "parsed" ? "C" : "B";
    packages.push({ name, group, refs, consumers, protectedByRole, grade });
  }
}
function values(o) { return typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(values) : []; }
const archive = [];
for (const p of tracked.filter((p) => p.startsWith("archive/"))) {
  const base = path.posix.basename(p);
  const original = p.startsWith("archive/unused-code/") ? "src/" + p.slice("archive/unused-code/".length) : null;
  const needles = new Set([p, base.replace(/\.asset\.json$/, "")]);
  if (original) { needles.add(original); needles.add(original.replace(/^src\//, "@/").replace(/\.[^.]+$/, "")); }
  if (p.endsWith(".asset.json")) {
    try { for (const v of values(JSON.parse(read(p)))) if (/^https?:\/\//i.test(v)) needles.add(v); } catch { needles.add("__UNPARSED_ASSET_POINTER__"); }
  }
  const refs = new Set(original ? inbound.get(moduleKey(original)) || [] : []);
  for (const [file, text] of texts) if ([...needles].some((n) => n.length >= 5 && text.includes(n))) refs.add(file);
  const preserved = p === "archive/README.md" || p.startsWith("archive/old-reports/");
  archive.push({ path: p, refs: [...refs].sort(), grade: preserved ? "KEEP" : refs.size ? "C" : needles.has("__UNPARSED_ASSET_POINTER__") ? "C" : "B" });
}
const orphanCandidates = tracked.filter((p) => /^src\/(?:components|features|hooks|lib|services|utils)\/.*\.[jt]sx?$/.test(p) && !/\.(?:test|spec|d)\.[jt]sx?$/.test(p) && !inbound.has(moduleKey(p)));
const gradeCounts = (arr) => arr.reduce((acc, x) => (acc[x.grade] = (acc[x.grade] || 0) + 1, acc), {});
console.log(JSON.stringify({ sha, trackedFiles: tracked.length, activeTextFiles: texts.size, excludedBinaryFiles: skipped.length, dynamicImportSites: dynamic, lockStatus, packageGrades: gradeCounts(packages), archiveGrades: gradeCounts(archive), removalApproved: 0 }, null, 2));
console.log("\nPACKAGE CHECKS (B/C = candidate only; KEEP = protected or referenced)");
for (const p of packages) console.log(`${p.grade} | ${p.group} | ${p.name} | refs=${p.refs.length} | consumers=${p.consumers.length} | ${p.refs.slice(0, 3).join(", ")} | ${p.consumers.slice(0, 3).join(", ")}`);
console.log("\nARCHIVE CHECKS");
for (const p of archive) console.log(`${p.grade} | ${p.path} | ${p.refs.join(", ")}`);
console.log("\nPOSSIBLE UNREFERENCED ACTIVE MODULES (B-; not proof of dead code)");
for (const p of orphanCandidates) console.log(`B- | ${p}`);
console.log("\nA- requires verified static and dependency checks plus candidate-removal build/test and smoke checks. This read-only audit approves no removals.");
