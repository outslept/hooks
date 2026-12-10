// Verifies what the site actually serves under /r: the output of lib/registry.ts,
// not a hand-maintained copy of it.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { registryBaseUrl } from "../lib/shared.ts";
import {
  getAllRegistryItems,
  getRegistryCatalog,
  getRegistryItemByName,
  toKebabCase,
} from "../lib/registry.ts";

const ROOT = process.cwd();
const EVENT_TARGET = "event-target";
const ALL = "all";
const DEP_PREFIX = `${registryBaseUrl}/`;

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

const exists = (p) => existsSync(path.join(ROOT, p));
const isFile = (p) => exists(p) && statSync(path.join(ROOT, p)).isFile();
const read = (p) => readFileSync(path.join(ROOT, p), "utf8");
const listFiles = (dir, suffix) =>
  readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(suffix));

const hooks = listFiles("hooks", ".ts")
  .filter((f) => f !== "index.ts")
  .map((f) => f.slice(0, -".ts".length))
  .sort();

// 1. Every hook ships with a test, a docs page and a demo.
for (const name of hooks) {
  if (!exists(`tests/${name}.test.ts`)) {
    fail(name, `missing tests/${name}.test.ts`);
  }
  if (!exists(`content/docs/${toKebabCase(name)}.mdx`)) {
    fail(name, `missing content/docs/${toKebabCase(name)}.mdx`);
  }
  if (!exists(`demos/${name}.tsx`)) {
    fail(name, `missing demos/${name}.tsx`);
  }
}

// 2. The served item set is exactly: every hook, the shared lib item and the bundle.
const items = getAllRegistryItems();
const byName = new Map(items.map((item) => [item.name, item]));

if (byName.size !== items.length) {
  fail("registry", "duplicate item names");
}

const expectedTypes = new Map([
  ...hooks.map((name) => [name, "registry:hook"]),
  [EVENT_TARGET, "registry:lib"],
  [ALL, "registry:hook"],
]);

for (const [name, type] of expectedTypes) {
  const item = byName.get(name);
  if (!item) {
    fail(name, "item is not served");
  } else if (item.type !== type) {
    fail(name, `type is "${item.type}", expected "${type}"`);
  }
}
for (const name of byName.keys()) {
  if (!expectedTypes.has(name)) {
    fail(name, "unexpected item");
  }
}

// 3. Files exist, target placeholders match the file type.
const TARGET_PREFIX = { "registry:hook": "@hooks/", "registry:lib": "@lib/" };
for (const item of items) {
  const seenPaths = new Set();
  for (const file of item.files) {
    if (seenPaths.has(file.path)) {
      fail(item.name, `duplicate file ${file.path}`);
    }
    seenPaths.add(file.path);

    if (!isFile(file.path)) {
      fail(item.name, `file ${file.path} does not exist`);
      continue;
    }
    if (file.content !== read(file.path)) {
      fail(item.name, `content of ${file.path} is stale`);
    }

    const prefix = TARGET_PREFIX[file.type];
    if (!prefix) {
      fail(item.name, `${file.path} has unsupported type "${file.type}"`);
    } else if (file.target !== `${prefix}${path.posix.basename(file.path)}`) {
      fail(item.name, `${file.path} has target "${file.target}"`);
    }
  }

  if (item.name !== ALL && item.name !== EVENT_TARGET) {
    const only = item.files.map((f) => f.path).join(", ");
    if (only !== `hooks/${item.name}.ts`) {
      fail(item.name, `expected only hooks/${item.name}.ts, got ${only}`);
    }
  }
}

// 4. Dependencies are absolute URLs of items that exist on our own host.
function depName(url) {
  if (!url.startsWith(DEP_PREFIX) || !url.endsWith(".json")) {
    return null;
  }
  return url.slice(DEP_PREFIX.length, -".json".length);
}

for (const item of items) {
  for (const url of item.registryDependencies ?? []) {
    const name = depName(url);
    if (!name) {
      fail(item.name, `dependency "${url}" is not "${DEP_PREFIX}<name>.json"`);
    } else if (name === item.name) {
      fail(item.name, "depends on itself");
    } else if (!byName.has(name)) {
      fail(item.name, `depends on unknown item "${name}"`);
    }
  }
}

// 5. Every local import of a shipped file resolves to a file shipped with the item
//    itself or with one of its (transitive) dependencies.
function shippedPaths(rootName) {
  const paths = new Set();
  const visited = new Set();
  const stack = [rootName];
  while (stack.length > 0) {
    const name = stack.pop();
    if (visited.has(name)) {
      continue;
    }
    visited.add(name);
    const item = byName.get(name);
    if (!item) {
      continue;
    }
    for (const file of item.files) {
      paths.add(file.path);
    }
    for (const url of item.registryDependencies ?? []) {
      const dep = depName(url);
      if (dep) {
        stack.push(dep);
      }
    }
  }
  return paths;
}

function stripComments(source) {
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:\\])\/\/.*$/gm, "$1");
}

function localImports(source) {
  const specs = [];
  for (const match of stripComments(source).matchAll(
    /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g,
  )) {
    const spec = match[1];
    if (spec.startsWith("@/") || spec.startsWith(".")) {
      specs.push(spec);
    }
  }
  return specs;
}

function resolveLocal(fromFile, spec) {
  const base = spec.startsWith("@/")
    ? spec.slice(2)
    : path.posix.join(path.posix.dirname(fromFile), spec);
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(isFile);
}

for (const item of items) {
  const shipped = shippedPaths(item.name);
  for (const file of item.files) {
    if (!/\.tsx?$/.test(file.path) || typeof file.content !== "string") {
      continue;
    }
    for (const spec of localImports(file.content)) {
      const resolved = resolveLocal(file.path, spec);
      if (!resolved) {
        fail(item.name, `${file.path} imports "${spec}", which does not exist`);
      } else if (!shipped.has(resolved)) {
        fail(
          item.name,
          `${file.path} imports ${resolved}, which is not shipped by the item or its dependencies`,
        );
      }
    }
  }
}

// 6. The catalog lists the same items and never leaks file contents.
const catalog = getRegistryCatalog();
if (catalog.items.length !== items.length) {
  fail("catalog", "item count differs from item payloads");
}
if (catalog.items.some((item) => item.files.some((file) => "content" in file))) {
  fail("catalog", "files must not include content");
}

// 7. Both the exact and the kebab-case URL resolve.
for (const name of hooks) {
  if (getRegistryItemByName(`${name}.json`)?.name !== name) {
    fail(name, `/r/${name}.json does not resolve`);
  }
  if (!getRegistryItemByName(`${toKebabCase(name)}.json`)) {
    fail(name, "kebab-case URL does not resolve");
  }
}

// 8. demos/index.ts has one entry per hook and each key loads its own module.
const demoEntries = [
  ...read("demos/index.ts").matchAll(/^\s*(\w+):\s*dynamic\(\(\)\s*=>\s*import\("\.\/(\w+)"\)\)/gm),
];
const demoKeys = new Set();
for (const [, key, moduleName] of demoEntries) {
  if (key !== moduleName) {
    fail("demos/index.ts", `key "${key}" loads "./${moduleName}"`);
  }
  if (demoKeys.has(key)) {
    fail("demos/index.ts", `duplicate entry "${key}"`);
  }
  demoKeys.add(key);
}
for (const name of hooks) {
  if (!demoKeys.has(name)) {
    fail("demos/index.ts", `no entry for hook "${name}"`);
  }
}
for (const key of demoKeys) {
  if (!hooks.includes(key)) {
    fail("demos/index.ts", `entry "${key}" has no matching hook`);
  }
}

// 9. No two test files are byte-identical (copy-paste placeholders).
const testFiles = listFiles("tests", ".test.ts");
const byHash = new Map();
for (const file of testFiles) {
  const hash = createHash("md5")
    .update(readFileSync(path.join(ROOT, "tests", file)))
    .digest("hex");
  byHash.set(hash, [...(byHash.get(hash) ?? []), file]);
}
for (const group of byHash.values()) {
  if (group.length > 1) {
    fail("tests", `identical files: ${group.join(", ")}`);
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(`::error::${problem}`);
  }
  console.error(`${problems.length} problem(s) found.`);
  process.exit(1);
}

const docs = listFiles("content/docs", ".mdx").length;
const demos = listFiles("demos", ".tsx").length;
console.log(
  `OK — ${hooks.length} hooks · ${items.length} registry items · docs ${docs} · demos ${demos} · tests ${testFiles.length} · all consistent.`,
);
