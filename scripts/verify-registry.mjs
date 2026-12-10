#!/usr/bin/env node
// The registry IS the product: consumers install hooks with
//   npx shadcn add @ohooks/useIdle
//
// Checks 9 invariants:
//   1. every hooks/*.ts has tests/{name}.test.ts
//   2. every hooks/*.ts has content/docs/{kebab}.mdx
//   3. every hooks/*.ts has demos/{name}.tsx
//   4. every hooks/*.ts has a registry entry
//   5. every files[].path in registry.json exists on disk
//   6. every registryDependencies resolves to a known item
//   7. no two test files are byte-identical
//   8. demos/index.ts maps every hook to its own demo module, and nothing else
//   9. every project file imported by a registry file ships with that item,
//      either in its own files[] or through registryDependencies
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const errors = [];
const fail = (msg) => errors.push(msg);

const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const list = (dir, re) =>
  exists(dir) ? fs.readdirSync(path.join(ROOT, dir)).filter((f) => re.test(f)) : [];

const hooks = list("hooks", /\.ts$/).map((f) => f.replace(/\.ts$/, ""));
const tests = list("tests", /\.test\.ts$/).map((f) => f.replace(/\.test\.ts$/, ""));
const docs = list("content/docs", /\.mdx$/).map((f) => f.replace(/\.mdx$/, ""));
const demos = list("demos", /\.tsx?$/)
  .filter((f) => !/^index\.tsx?$/.test(f))
  .map((f) => f.replace(/\.tsx?$/, ""));

if (!hooks.length) {
  console.error("::error::no hooks found — wrong working directory?");
  process.exit(2);
}

let registry;
try {
  registry = JSON.parse(read("registry.json"));
} catch (e) {
  console.error(`::error::cannot parse registry.json: ${e.message}`);
  process.exit(2);
}

const items = registry.items ?? registry;
const byName = new Map(items.map((i) => [i.name, i]));
const hookSet = new Set(hooks);
const testSet = new Set(tests);
const docSet = new Set(docs);
const demoSet = new Set(demos);

// 1–4
for (const h of hooks) {
  if (!testSet.has(h)) fail(`no test: tests/${h}.test.ts`);
  if (!docSet.has(kebab(h))) fail(`no doc: content/docs/${kebab(h)}.mdx (for hooks/${h}.ts)`);
  if (!demoSet.has(h)) fail(`no demo: demos/${h}.tsx`);
  if (!byName.has(h)) fail(`no registry entry for hooks/${h}.ts`);
}

// 5
for (const item of items) {
  for (const file of item.files ?? []) {
    if (!exists(file.path))
      fail(`registry item "${item.name}" points at missing file: ${file.path}`);
  }
}

// 6
for (const item of items) {
  for (const dep of item.registryDependencies ?? []) {
    if (!byName.has(dep)) fail(`"${item.name}" depends on unknown registry item "${dep}"`);
  }
}

// 7
const byHash = new Map();
for (const t of testSet) {
  const h = crypto
    .createHash("md5")
    .update(fs.readFileSync(path.join(ROOT, "tests", `${t}.test.ts`)))
    .digest("hex");
  if (!byHash.has(h)) byHash.set(h, []);
  byHash.get(h).push(t);
}
for (const group of byHash.values()) {
  if (group.length > 1) fail(`byte-identical test files: ${group.join(", ")}`);
}

// 8
const DEMO_INDEX_ENTRY = /^\s*(\w+):\s*dynamic\(\(\)\s*=>\s*import\("\.\/(\w+)"\)\)/gm;
const demoIndexFile = ["demos/index.ts", "demos/index.tsx"].find(exists);
if (!demoIndexFile) {
  fail("missing demos/index.ts");
} else {
  const entries = [...read(demoIndexFile).matchAll(DEMO_INDEX_ENTRY)];
  if (!entries.length) {
    fail(`${demoIndexFile}: no entries recognised, the format changed? Update DEMO_INDEX_ENTRY.`);
  } else {
    const keys = new Set();
    for (const [, key, target] of entries) {
      if (key !== target) fail(`${demoIndexFile}: "${key}" imports "./${target}"`);
      if (keys.has(key)) fail(`${demoIndexFile}: duplicate key "${key}"`);
      keys.add(key);
    }
    for (const h of hooks) {
      if (!keys.has(h)) fail(`${demoIndexFile}: no entry for hook "${h}"`);
    }
    for (const k of keys) {
      if (!hookSet.has(k)) fail(`${demoIndexFile}: entry "${k}" has no hooks/${k}.ts`);
    }
  }
}

// 9
const IMPORT_SPECIFIER = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function localImports(file) {
  const result = [];
  for (const [, spec] of stripComments(read(file)).matchAll(IMPORT_SPECIFIER)) {
    let base;
    if (spec.startsWith("@/")) base = spec.slice(2);
    else if (spec.startsWith(".")) base = path.posix.join(path.posix.dirname(file), spec);
    else continue;
    const resolved = [".ts", ".tsx"].map((ext) => base + ext).find(exists);
    result.push({ spec, resolved });
  }
  return result;
}

function shippedPaths(item) {
  const paths = new Set();
  const seen = new Set();
  const stack = [item];
  while (stack.length) {
    const current = stack.pop();
    if (seen.has(current.name)) continue;
    seen.add(current.name);
    for (const f of current.files ?? []) paths.add(f.path);
    for (const dep of current.registryDependencies ?? []) {
      const next = byName.get(dep);
      if (next) stack.push(next);
    }
  }
  return paths;
}

for (const item of items) {
  const shipped = shippedPaths(item);
  for (const file of item.files ?? []) {
    if (!/\.tsx?$/.test(file.path) || !exists(file.path)) continue;
    for (const { spec, resolved } of localImports(file.path)) {
      if (!resolved) {
        fail(`"${item.name}": ${file.path} imports "${spec}", which does not resolve to a file`);
      } else if (!shipped.has(resolved)) {
        fail(
          `"${item.name}": ${file.path} imports ${resolved}, which is not shipped by the item or its registryDependencies`,
        );
      }
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`);
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}

console.log(
  `OK — ${hooks.length} hooks · ${items.length} registry items · ` +
    `docs ${docs.length} · demos ${demos.length} · tests ${tests.length} · all consistent.`,
);
